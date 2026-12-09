import { createHmac, randomBytes, randomInt, timingSafeEqual } from 'node:crypto'
import { config } from '../config/env.js'
import { ApiError } from '../utils/ApiError.js'

export function generateOtp() {
  return String(randomInt(100000, 1000000))
}

export function generateOtpSalt() {
  return randomBytes(16).toString('hex')
}

export function hashOtp(code, salt) {
  if (!config.hasOtpHashSecret) {
    throw new ApiError(503, 'OTP verification is not configured on this server.', 'OTP_CONFIGURATION_ERROR')
  }
  return createHmac('sha256', config.OTP_HASH_SECRET).update(`${salt}:${code}`).digest('hex')
}

export function isOtpValid(code, salt, expectedHash) {
  const actualHash = Buffer.from(hashOtp(code, salt), 'hex')
  const storedHash = Buffer.from(expectedHash, 'hex')
  return actualHash.length === storedHash.length && timingSafeEqual(actualHash, storedHash)
}
