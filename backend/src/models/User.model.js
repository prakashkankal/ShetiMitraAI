import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Name is required'], trim: true, maxlength: 100 },
    email: {
      type: String,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email'],
    },
    mobile: {
      type: String,
      trim: true,
      match: [/^\+[1-9]\d{6,14}$/, 'Please enter a valid mobile number'],
    },
    passwordHash: { type: String, required: true, select: false },
    preferredLanguage: { type: String, enum: ['mr', 'hi', 'en'], default: 'en' },
    district: { type: String, trim: true, maxlength: 100, default: '' },
    farmSize: { type: Number, min: 0 },
    isVerified: { type: Boolean, default: false },
    accountStatus: { type: String, enum: ['active', 'suspended'], default: 'active' },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, ret) => {
        delete ret.passwordHash
        delete ret.__v
        return ret
      },
    },
  }
)

userSchema.pre('validate', function validateContact() {
  if (!this.email && !this.mobile) {
    this.invalidate('email', 'An email address or mobile number is required')
  }
})

userSchema.index(
  { email: 1 },
  { name: 'email_unique_partial', unique: true, partialFilterExpression: { email: { $type: 'string' } } },
)
userSchema.index(
  { mobile: 1 },
  { name: 'mobile_unique_partial', unique: true, partialFilterExpression: { mobile: { $type: 'string' } } },
)

userSchema.methods.comparePassword = async function (plainPassword) {
  return bcrypt.compare(plainPassword, this.passwordHash)
}

export const User = mongoose.model('User', userSchema)
