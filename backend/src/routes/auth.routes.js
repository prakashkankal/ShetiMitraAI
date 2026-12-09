import { Router } from 'express'
import {
  beginContactChange,
  getMe,
  login,
  logout,
  register,
  resendContactChangeCode,
  resendRegistrationCode,
  updateProfile,
  verifyContactChange,
  verifyRegistration,
} from '../controllers/auth.controller.js'
import { protect } from '../middleware/auth.middleware.js'
import { authLimiter, otpLimiter } from '../middleware/rateLimiter.js'

const router = Router()

router.post('/register', authLimiter, otpLimiter, register)
router.post('/register/verify', authLimiter, otpLimiter, verifyRegistration)
router.post('/register/resend', authLimiter, otpLimiter, resendRegistrationCode)
router.post('/login', authLimiter, login)
router.get('/me', protect, getMe)
router.patch('/profile', protect, updateProfile)
router.post('/contact/change', protect, authLimiter, otpLimiter, beginContactChange)
router.post('/contact/verify', protect, authLimiter, otpLimiter, verifyContactChange)
router.post('/contact/resend', protect, authLimiter, otpLimiter, resendContactChangeCode)
router.post('/logout', logout)

export default router
