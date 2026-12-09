import request from 'supertest'
import { jest } from '@jest/globals'
import { errorMiddleware } from '../src/middleware/error.middleware.js'

process.env.OTP_HASH_SECRET = 'test-otp-hash-secret-not-for-production'

const otpDeliveryMocks = {
  assertDeliveryConfigured: jest.fn(),
  sendOtp: jest.fn(),
}

jest.unstable_mockModule('../src/services/otpDelivery.service.js', () => otpDeliveryMocks)

const [{ default: app }, { User }, { RegistrationChallenge }, { config }, { hashOtp }] = await Promise.all([
  import('../src/app.js'),
  import('../src/models/User.model.js'),
  import('../src/models/RegistrationChallenge.model.js'),
  import('../src/config/env.js'),
  import('../src/services/otpCrypto.js'),
])

describe('Auth API', () => {
  const validUser = {
    name: 'Test Farmer',
    email: 'farmer@test.com',
    password: 'password123',
    preferredLanguage: 'en',
  }
  const challengeId = '507f1f77bcf86cd799439099'
  const mockDbUser = {
    _id: challengeId,
    name: 'Test Farmer',
    email: 'farmer@test.com',
    preferredLanguage: 'en',
    role: 'user',
    accountStatus: 'active',
    comparePassword: async (password) => password === 'password123',
    save: jest.fn(),
  }

  afterEach(() => {
    jest.restoreAllMocks()
    jest.clearAllMocks()
  })

  it('does not mark a newly created user verified by default', () => {
    const user = new User({ name: 'Test Farmer', email: 'farmer@test.com', passwordHash: 'hashed' })

    expect(user.isVerified).toBe(false)
  })

  it('maps duplicate contact index errors to a registration conflict', () => {
    const response = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    }

    errorMiddleware({ code: 11000, keyPattern: { email: 1 } }, {}, response, jest.fn())

    expect(response.status).toHaveBeenCalledWith(409)
    expect(response.json).toHaveBeenCalledWith(expect.objectContaining({ code: 'CONTACT_EXISTS' }))
  })

  describe('POST /api/v1/auth/register', () => {
    it('sends an OTP and does not create an account before verification', async () => {
      jest.spyOn(User, 'findOne').mockResolvedValue(null)
      const pendingChallenge = { _id: challengeId, expiresAt: new Date(Date.now() + 300000) }
      jest.spyOn(RegistrationChallenge, 'create').mockResolvedValue(pendingChallenge)
      jest.spyOn(User, 'create').mockResolvedValue(mockDbUser)
      otpDeliveryMocks.sendOtp.mockResolvedValue(undefined)

      const response = await request(app).post('/api/v1/auth/register').send(validUser)

      expect(response.status).toBe(202)
      expect(response.body.success).toBe(true)
      expect(response.body.data.challengeId).toBe(challengeId)
      expect(response.body.data.destination).toBe('f*****@test.com')
      expect(response.body.data.token).toBeUndefined()
      expect(User.create).not.toHaveBeenCalled()
      expect(otpDeliveryMocks.assertDeliveryConfigured).toHaveBeenCalledWith('email')
      expect(otpDeliveryMocks.sendOtp).toHaveBeenCalledWith(
        expect.objectContaining({ method: 'email', destination: validUser.email }),
      )
    })

    it('rejects duplicate contact details', async () => {
      jest.spyOn(User, 'findOne').mockResolvedValue(mockDbUser)

      const response = await request(app).post('/api/v1/auth/register').send(validUser)

      expect(response.status).toBe(409)
      expect(response.body.code).toBe('CONTACT_EXISTS')
    })

    it('rejects invalid contacts and short passwords', async () => {
      const shortPassword = await request(app)
        .post('/api/v1/auth/register')
        .send({ ...validUser, password: '123' })
      const invalidEmail = await request(app)
        .post('/api/v1/auth/register')
        .send({ ...validUser, email: 'not-an-email' })

      expect(shortPassword.status).toBe(400)
      expect(invalidEmail.status).toBe(400)
      expect(otpDeliveryMocks.sendOtp).not.toHaveBeenCalled()
    })
  })

  describe('POST /api/v1/auth/register/verify', () => {
    it('creates the account only after consuming a valid OTP and sets an HttpOnly cookie', async () => {
      const code = '123456'
      const challenge = {
        _id: challengeId,
        purpose: 'registration',
        name: validUser.name,
        email: validUser.email,
        passwordHash: 'already-bcrypt-hashed',
        preferredLanguage: 'en',
        district: 'Pune',
        attempts: 0,
        otpSalt: 'random-salt',
        otpHash: hashOtp(code, 'random-salt'),
        expiresAt: new Date(Date.now() + 300000),
      }
      jest.spyOn(RegistrationChallenge, 'findById').mockReturnValue({
        select: async () => challenge,
      })
      jest.spyOn(RegistrationChallenge, 'findOneAndDelete').mockResolvedValue(challenge)
      jest.spyOn(User, 'create').mockResolvedValue(mockDbUser)

      const response = await request(app)
        .post('/api/v1/auth/register/verify')
        .send({ challengeId, code })

      expect(response.status).toBe(201)
      expect(response.body.data.user.email).toBe(validUser.email)
      expect(response.body.data.token).toBeUndefined()
      expect(response.headers['set-cookie'][0]).toContain('HttpOnly')
      expect(User.create).toHaveBeenCalledWith(expect.objectContaining({ isVerified: true }))
    })

    it('counts an incorrect OTP attempt and does not create a user', async () => {
      const challenge = {
        _id: challengeId,
        purpose: 'registration',
        attempts: 0,
        otpSalt: 'random-salt',
        otpHash: hashOtp('123456', 'random-salt'),
        expiresAt: new Date(Date.now() + 300000),
      }
      jest.spyOn(RegistrationChallenge, 'findById').mockReturnValue({
        select: async () => challenge,
      })
      jest.spyOn(RegistrationChallenge, 'findOneAndUpdate').mockResolvedValue({ attempts: 1 })
      jest.spyOn(User, 'create').mockResolvedValue(mockDbUser)

      const response = await request(app)
        .post('/api/v1/auth/register/verify')
        .send({ challengeId, code: '000000' })

      expect(response.status).toBe(400)
      expect(response.body.code).toBe('INVALID_OTP')
      expect(RegistrationChallenge.findOneAndUpdate).toHaveBeenCalled()
      expect(User.create).not.toHaveBeenCalled()
    })

  })

  describe('POST /api/v1/auth/login', () => {
    it('signs in by email using a cookie-backed session', async () => {
      jest.spyOn(User, 'findOne').mockReturnValue({
        select: async () => mockDbUser,
      })

      const response = await request(app)
        .post('/api/v1/auth/login')
        .send({ identifier: validUser.email, password: validUser.password })

      expect(response.status).toBe(200)
      expect(response.body.data.user.email).toBe(validUser.email)
      expect(response.body.data.token).toBeUndefined()
      expect(response.headers['set-cookie'][0]).toContain('HttpOnly')
    })

    it('normalizes a mobile login identifier', async () => {
      const findUser = jest.spyOn(User, 'findOne').mockReturnValue({
        select: async () => ({ ...mockDbUser, comparePassword: async () => true }),
      })

      const response = await request(app)
        .post('/api/v1/auth/login')
        .send({ identifier: '9876543210', password: validUser.password })

      expect(response.status).toBe(200)
      expect(findUser).toHaveBeenCalledWith({ mobile: '+919876543210' })
    })
  })

  describe('profile session', () => {
    it('returns the authenticated user and allows profile updates', async () => {
      const token = (await import('jsonwebtoken')).default.sign({ id: mockDbUser._id }, config.JWT_SECRET)
      jest.spyOn(User, 'findById').mockReturnValue({
        select: async () => mockDbUser,
      })

      const profileResponse = await request(app)
        .patch('/api/v1/auth/profile')
        .set('Authorization', `Bearer ${token}`)
        .send({ name: 'Updated Farmer', farmSize: 3.5 })

      expect(profileResponse.status).toBe(200)
      expect(profileResponse.body.data.name).toBe('Updated Farmer')
      expect(mockDbUser.save).toHaveBeenCalled()
    })

    it('requires an OTP to replace a registered contact', async () => {
      const token = (await import('jsonwebtoken')).default.sign({ id: mockDbUser._id }, config.JWT_SECRET)
      const pendingChallenge = { _id: challengeId, expiresAt: new Date(Date.now() + 300000) }
      const code = '654321'
      const challenge = {
        _id: challengeId,
        purpose: 'contact_change',
        userId: mockDbUser._id,
        mobile: '+919876543210',
        attempts: 0,
        otpSalt: 'contact-change-salt',
        otpHash: hashOtp(code, 'contact-change-salt'),
        expiresAt: new Date(Date.now() + 300000),
      }
      jest.spyOn(User, 'findById').mockReturnValue({ select: async () => mockDbUser })
      jest.spyOn(User, 'findOne').mockResolvedValue(null)
      jest.spyOn(RegistrationChallenge, 'create').mockResolvedValue(pendingChallenge)
      jest.spyOn(RegistrationChallenge, 'findById').mockReturnValue({ select: async () => challenge })
      jest.spyOn(RegistrationChallenge, 'findOneAndDelete').mockResolvedValue(challenge)
      otpDeliveryMocks.sendOtp.mockResolvedValue(undefined)

      const startResponse = await request(app)
        .post('/api/v1/auth/contact/change')
        .set('Authorization', `Bearer ${token}`)
        .send({ mobile: '9876543210' })
      const verifyResponse = await request(app)
        .post('/api/v1/auth/contact/verify')
        .set('Authorization', `Bearer ${token}`)
        .send({ challengeId, code })

      expect(startResponse.status).toBe(202)
      expect(startResponse.body.data.destination).toBe('+91******3210')
      expect(verifyResponse.status).toBe(200)
      expect(verifyResponse.body.data.mobile).toBe('+919876543210')
      expect(mockDbUser.save).toHaveBeenCalled()
    })
  })
})
