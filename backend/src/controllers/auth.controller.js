import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { User } from '../models/User.model.js'
import { RegistrationChallenge } from '../models/RegistrationChallenge.model.js'
import { ApiError } from '../utils/ApiError.js'
import { ApiResponse } from '../utils/ApiResponse.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import {
  challengeIdSchema,
  contactChangeSchema,
  loginSchema,
  profileUpdateSchema,
  registerSchema,
  verifyOtpSchema,
} from '../validators/auth.validator.js'
import { config } from '../config/env.js'
import { generateOtp, generateOtpSalt, hashOtp, isOtpValid } from '../services/otpCrypto.js'
import { assertDeliveryConfigured, sendOtp } from '../services/otpDelivery.service.js'

const OTP_MAX_ATTEMPTS = 5
const OTP_MAX_RESENDS = 3
const OTP_RESEND_COOLDOWN_MS = 60 * 1000

function signToken(userId) {
  return jwt.sign({ id: userId }, config.JWT_SECRET, { expiresIn: config.JWT_EXPIRES_IN })
}

function sendTokenResponse(res, user, statusCode = 200) {
  const token = signToken(user._id)
  res.cookie('token', token, {
    httpOnly: true,
    secure: config.COOKIE_SECURE,
    sameSite: config.COOKIE_SAME_SITE,
    path: '/',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  })
  return res.status(statusCode).json(new ApiResponse(statusCode, 'Success', { user }))
}

function normalizeMobile(value) {
  const digits = value.replace(/\D/g, '')
  if (value.startsWith('+')) return `+${digits}`
  return `+91${digits}`
}

function contactDetails({ email, mobile }) {
  if (email) return { method: 'email', email, mobile: undefined, destination: email }
  const normalizedMobile = normalizeMobile(mobile)
  return { method: 'sms', email: undefined, mobile: normalizedMobile, destination: normalizedMobile }
}

function maskDestination(method, destination) {
  if (method === 'email') {
    const [name, domain] = destination.split('@')
    return `${name.slice(0, 1)}${'*'.repeat(Math.max(2, name.length - 1))}@${domain}`
  }
  return `${destination.slice(0, 3)}${'*'.repeat(Math.max(0, destination.length - 7))}${destination.slice(-4)}`
}

function otpExpiry() {
  const ttlMinutes = Number.isFinite(config.OTP_TTL_MINUTES) && config.OTP_TTL_MINUTES > 0
    ? config.OTP_TTL_MINUTES
    : 5
  return new Date(Date.now() + ttlMinutes * 60 * 1000)
}

function parseOrThrow(schema, body) {
  const parsed = schema.safeParse(body)
  if (!parsed.success) {
    throw new ApiError(400, parsed.error.issues[0].message, 'VALIDATION_ERROR')
  }
  return parsed.data
}

async function loadChallenge(challengeId) {
  return RegistrationChallenge.findById(challengeId).select('+passwordHash +otpHash +otpSalt')
}

function ensureChallengeAvailable(challenge, purpose) {
  if (!challenge || challenge.purpose !== purpose || new Date(challenge.expiresAt).getTime() <= Date.now()) {
    throw new ApiError(410, 'This verification request has expired. Please start again.', 'OTP_EXPIRED')
  }
  if ((challenge.attempts || 0) >= OTP_MAX_ATTEMPTS) {
    throw new ApiError(429, 'Too many incorrect codes. Start the verification process again.', 'OTP_ATTEMPTS_EXHAUSTED')
  }
}

async function verifyAndConsumeChallenge(challenge, code) {
  const attempts = challenge.attempts || 0
  if (!isOtpValid(code, challenge.otpSalt, challenge.otpHash)) {
    const updated = await RegistrationChallenge.findOneAndUpdate(
      { _id: challenge._id, attempts, expiresAt: { $gt: new Date() } },
      { $inc: { attempts: 1 } },
      { new: true },
    )
    if (!updated) {
      throw new ApiError(409, 'This verification request changed. Request a new code and try again.', 'OTP_CHALLENGE_CHANGED')
    }
    if (updated.attempts >= OTP_MAX_ATTEMPTS) {
      await RegistrationChallenge.deleteOne({ _id: challenge._id })
      throw new ApiError(429, 'Too many incorrect codes. Start the verification process again.', 'OTP_ATTEMPTS_EXHAUSTED')
    }
    throw new ApiError(400, 'The verification code is incorrect.', 'INVALID_OTP')
  }

  const consumed = await RegistrationChallenge.findOneAndDelete({
    _id: challenge._id,
    attempts,
    expiresAt: { $gt: new Date() },
  })
  if (!consumed) {
    throw new ApiError(409, 'This verification request was already used or expired.', 'OTP_CHALLENGE_CHANGED')
  }
}

async function createChallenge({ purpose, userId, profile = {}, contact }) {
  assertDeliveryConfigured(contact.method)
  const code = generateOtp()
  const salt = generateOtpSalt()
  const now = new Date()
  const challenge = await RegistrationChallenge.create({
    purpose,
    userId,
    ...profile,
    ...contact,
    otpSalt: salt,
    otpHash: hashOtp(code, salt),
    lastSentAt: now,
    expiresAt: otpExpiry(),
  })

  try {
    await sendOtp({ method: contact.method, destination: contact.destination, code })
  } catch (error) {
    if (purpose === 'registration') {
      await RegistrationChallenge.deleteOne({ _id: challenge._id })
    }
    throw error
  }

  return challenge
}

export const register = asyncHandler(async (req, res) => {
  const data = parseOrThrow(registerSchema, req.body)
  const contact = contactDetails(data)
  const existing = await User.findOne(contact.email ? { email: contact.email } : { mobile: contact.mobile })
  if (existing) throw new ApiError(409, 'An account already uses this contact.', 'CONTACT_EXISTS')

  const passwordHash = await bcrypt.hash(data.password, 12)
  const challenge = await createChallenge({
    purpose: 'registration',
    profile: {
      name: data.name,
      email: contact.email,
      mobile: contact.mobile,
      passwordHash,
      preferredLanguage: data.preferredLanguage || 'en',
      district: data.district || '',
      farmSize: data.farmSize,
    },
    contact,
  })

  return res.status(202).json(
    new ApiResponse(202, 'Verification code sent', {
      challengeId: challenge._id,
      destination: maskDestination(contact.method, contact.destination),
      method: contact.method,
      expiresAt: challenge.expiresAt,
      resendAfterSeconds: OTP_RESEND_COOLDOWN_MS / 1000,
    }),
  )
})

export const verifyRegistration = asyncHandler(async (req, res) => {
  const data = parseOrThrow(verifyOtpSchema, req.body)
  const challenge = await loadChallenge(data.challengeId)
  ensureChallengeAvailable(challenge, 'registration')
  await verifyAndConsumeChallenge(challenge, data.code)

  const user = await User.create({
    name: challenge.name,
    email: challenge.email,
    mobile: challenge.mobile,
    passwordHash: challenge.passwordHash,
    preferredLanguage: challenge.preferredLanguage,
    district: challenge.district,
    farmSize: challenge.farmSize,
    isVerified: true,
  })
  return sendTokenResponse(res, user, 201)
})

export const resendRegistrationCode = asyncHandler(async (req, res) => {
  const data = parseOrThrow(challengeIdSchema, req.body)
  const challenge = await loadChallenge(data.challengeId)
  ensureChallengeAvailable(challenge, 'registration')

  if ((challenge.resendCount || 0) >= OTP_MAX_RESENDS) {
    throw new ApiError(429, 'The resend limit has been reached. Start registration again.', 'OTP_RESEND_LIMIT')
  }
  const elapsed = Date.now() - new Date(challenge.lastSentAt).getTime()
  if (elapsed < OTP_RESEND_COOLDOWN_MS) {
    const remaining = Math.ceil((OTP_RESEND_COOLDOWN_MS - elapsed) / 1000)
    throw new ApiError(429, `Please wait ${remaining} seconds before requesting another code.`, 'OTP_RESEND_COOLDOWN')
  }

  assertDeliveryConfigured(challenge.method)
  const code = generateOtp()
  const salt = generateOtpSalt()
  const now = new Date()
  const updated = await RegistrationChallenge.findOneAndUpdate(
    {
      _id: challenge._id,
      resendCount: challenge.resendCount || 0,
      expiresAt: { $gt: now },
      lastSentAt: challenge.lastSentAt,
    },
    {
      $set: { otpSalt: salt, otpHash: hashOtp(code, salt), lastSentAt: now, expiresAt: otpExpiry(), attempts: 0 },
      $inc: { resendCount: 1 },
    },
    { new: true },
  )
  if (!updated) {
    throw new ApiError(409, 'This verification request changed. Try again.', 'OTP_CHALLENGE_CHANGED')
  }

  await sendOtp({ method: challenge.method, destination: challenge.destination, code })
  return res.json(
    new ApiResponse(200, 'A new verification code was sent', {
      destination: maskDestination(challenge.method, challenge.destination),
      resendAfterSeconds: OTP_RESEND_COOLDOWN_MS / 1000,
    }),
  )
})

function identifierQuery(identifier) {
  if (identifier.includes('@')) {
    const email = identifier.trim().toLowerCase()
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      throw new ApiError(400, 'Enter a valid email address or mobile number.', 'VALIDATION_ERROR')
    }
    return { email }
  }

  const digits = identifier.replace(/\D/g, '')
  const validLocal = digits.length === 10 && !identifier.trim().startsWith('+')
  const validInternational = identifier.trim().startsWith('+') && digits.length >= 7 && digits.length <= 15
  if (!validLocal && !validInternational) {
    throw new ApiError(400, 'Enter a valid email address or mobile number.', 'VALIDATION_ERROR')
  }
  return { mobile: normalizeMobile(identifier) }
}

export const login = asyncHandler(async (req, res) => {
  const data = parseOrThrow(loginSchema, req.body)
  const identifier = data.identifier || data.email
  const user = await User.findOne(identifierQuery(identifier)).select('+passwordHash')
  if (!user || user.accountStatus === 'suspended') {
    throw new ApiError(401, 'Invalid email/mobile number or password', 'INVALID_CREDENTIALS')
  }

  const isValid = await user.comparePassword(data.password)
  if (!isValid) throw new ApiError(401, 'Invalid email/mobile number or password', 'INVALID_CREDENTIALS')
  return sendTokenResponse(res, user)
})

export const getMe = asyncHandler(async (req, res) => {
  return res.json(new ApiResponse(200, 'User profile', req.user))
})

export const updateProfile = asyncHandler(async (req, res) => {
  const data = parseOrThrow(profileUpdateSchema, req.body)
  Object.assign(req.user, data)
  await req.user.save()
  return res.json(new ApiResponse(200, 'Profile updated', req.user))
})

export const beginContactChange = asyncHandler(async (req, res) => {
  const data = parseOrThrow(contactChangeSchema, req.body)
  const contact = contactDetails(data)
  const currentContact = contact.email ? req.user.email : req.user.mobile
  if (currentContact === (contact.email || contact.mobile)) {
    throw new ApiError(400, 'This is already your registered contact.', 'CONTACT_UNCHANGED')
  }

  const existing = await User.findOne(
    contact.email
      ? { email: contact.email, _id: { $ne: req.user._id } }
      : { mobile: contact.mobile, _id: { $ne: req.user._id } },
  )
  if (existing) throw new ApiError(409, 'An account already uses this contact.', 'CONTACT_EXISTS')

  const challenge = await createChallenge({
    purpose: 'contact_change',
    userId: req.user._id,
    profile: { email: contact.email, mobile: contact.mobile },
    contact,
  })
  return res.status(202).json(
    new ApiResponse(202, 'Verification code sent', {
      challengeId: challenge._id,
      destination: maskDestination(contact.method, contact.destination),
      method: contact.method,
      expiresAt: challenge.expiresAt,
      resendAfterSeconds: OTP_RESEND_COOLDOWN_MS / 1000,
    }),
  )
})

export const verifyContactChange = asyncHandler(async (req, res) => {
  const data = parseOrThrow(verifyOtpSchema, req.body)
  const challenge = await loadChallenge(data.challengeId)
  ensureChallengeAvailable(challenge, 'contact_change')
  if (String(challenge.userId) !== String(req.user._id)) {
    throw new ApiError(404, 'Verification request not found.', 'OTP_NOT_FOUND')
  }

  await verifyAndConsumeChallenge(challenge, data.code)
  req.user.email = challenge.email
  req.user.mobile = challenge.mobile
  await req.user.save()
  return res.json(new ApiResponse(200, 'Contact details updated', req.user))
})

export const resendContactChangeCode = asyncHandler(async (req, res) => {
  const data = parseOrThrow(challengeIdSchema, req.body)
  const challenge = await loadChallenge(data.challengeId)
  ensureChallengeAvailable(challenge, 'contact_change')
  if (String(challenge.userId) !== String(req.user._id)) {
    throw new ApiError(404, 'Verification request not found.', 'OTP_NOT_FOUND')
  }
  if ((challenge.resendCount || 0) >= OTP_MAX_RESENDS) {
    throw new ApiError(429, 'The resend limit has been reached. Start again.', 'OTP_RESEND_LIMIT')
  }
  const elapsed = Date.now() - new Date(challenge.lastSentAt).getTime()
  if (elapsed < OTP_RESEND_COOLDOWN_MS) {
    const remaining = Math.ceil((OTP_RESEND_COOLDOWN_MS - elapsed) / 1000)
    throw new ApiError(429, `Please wait ${remaining} seconds before requesting another code.`, 'OTP_RESEND_COOLDOWN')
  }

  assertDeliveryConfigured(challenge.method)
  const code = generateOtp()
  const salt = generateOtpSalt()
  const now = new Date()
  const updated = await RegistrationChallenge.findOneAndUpdate(
    {
      _id: challenge._id,
      userId: req.user._id,
      resendCount: challenge.resendCount || 0,
      expiresAt: { $gt: now },
      lastSentAt: challenge.lastSentAt,
    },
    {
      $set: { otpSalt: salt, otpHash: hashOtp(code, salt), lastSentAt: now, expiresAt: otpExpiry(), attempts: 0 },
      $inc: { resendCount: 1 },
    },
    { new: true },
  )
  if (!updated) {
    throw new ApiError(409, 'This verification request changed. Try again.', 'OTP_CHALLENGE_CHANGED')
  }
  await sendOtp({ method: challenge.method, destination: challenge.destination, code })
  return res.json(new ApiResponse(200, 'A new verification code was sent', {
    destination: maskDestination(challenge.method, challenge.destination),
    resendAfterSeconds: OTP_RESEND_COOLDOWN_MS / 1000,
  }))
})

export const logout = asyncHandler(async (_req, res) => {
  res.cookie('token', '', {
    httpOnly: true,
    secure: config.COOKIE_SECURE,
    sameSite: config.COOKIE_SAME_SITE,
    path: '/',
    expires: new Date(0),
  })
  return res.json(new ApiResponse(200, 'Logged out successfully'))
})
