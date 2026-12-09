import mongoose from 'mongoose'

const registrationChallengeSchema = new mongoose.Schema(
  {
    purpose: { type: String, enum: ['registration', 'contact_change'], required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    name: { type: String, trim: true, maxlength: 100 },
    email: { type: String, lowercase: true, trim: true },
    mobile: { type: String, trim: true },
    passwordHash: { type: String, select: false },
    preferredLanguage: { type: String, enum: ['mr', 'hi', 'en'], default: 'en' },
    district: { type: String, trim: true, maxlength: 100, default: '' },
    farmSize: { type: Number, min: 0 },
    method: { type: String, enum: ['email', 'sms'], required: true },
    destination: { type: String, required: true },
    otpHash: { type: String, required: true, select: false },
    otpSalt: { type: String, required: true, select: false },
    attempts: { type: Number, default: 0 },
    resendCount: { type: Number, default: 0 },
    lastSentAt: { type: Date, required: true },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true },
)

registrationChallengeSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 })

export const RegistrationChallenge = mongoose.model('RegistrationChallenge', registrationChallengeSchema)
