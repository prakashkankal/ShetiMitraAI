import 'dotenv/config'

function requireEnv(key) {
  const val = process.env[key]
  if (!val && process.env.NODE_ENV === 'production') {
    throw new Error(`Missing required environment variable: ${key}`)
  }
  return val || ''
}

function optionalEnv(key, fallback = '') {
  return process.env[key] || fallback
}

export const config = Object.freeze({
  NODE_ENV: optionalEnv('NODE_ENV', 'development'),
  PORT: parseInt(optionalEnv('PORT', '5000'), 10),
  FRONTEND_URL: optionalEnv('FRONTEND_URL', 'http://localhost:5173'),

  MONGODB_URI: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/shetimitra',
  JWT_SECRET: process.env.JWT_SECRET || 'shetimitra-dev-jwt-secret-min-32-chars-long!',
  JWT_EXPIRES_IN: optionalEnv('JWT_EXPIRES_IN', '7d'),
  OTP_HASH_SECRET: optionalEnv(
    'OTP_HASH_SECRET',
    process.env.NODE_ENV === 'production'
      ? ''
      : 'shetimitra-local-otp-hash-secret-change-before-deploy',
  ),
  OTP_TTL_MINUTES: Number.parseInt(optionalEnv('OTP_TTL_MINUTES', '5'), 10),
  SMTP_HOST: optionalEnv('SMTP_HOST'),
  SMTP_PORT: Number.parseInt(optionalEnv('SMTP_PORT', '587'), 10),
  SMTP_SECURE: optionalEnv('SMTP_SECURE', 'false') === 'true',
  SMTP_USER: optionalEnv('SMTP_USER'),
  SMTP_PASSWORD: optionalEnv('SMTP_PASSWORD'),
  SMTP_FROM: optionalEnv('SMTP_FROM'),
  MSG91_AUTH_KEY: optionalEnv('MSG91_AUTH_KEY'),
  MSG91_TEMPLATE_ID: optionalEnv('MSG91_TEMPLATE_ID'),

  CLOUDINARY_CLOUD_NAME: optionalEnv('CLOUDINARY_CLOUD_NAME'),
  CLOUDINARY_API_KEY: optionalEnv('CLOUDINARY_API_KEY'),
  CLOUDINARY_API_SECRET: optionalEnv('CLOUDINARY_API_SECRET'),

  WEATHER_API_KEY: optionalEnv('WEATHER_API_KEY'),

  AI_PROVIDER: optionalEnv('AI_PROVIDER', 'gemini'),
  AI_API_KEY: optionalEnv('AI_API_KEY'),
  AI_MODEL: optionalEnv('AI_MODEL', 'gemini-1.5-flash'),

  get isProduction() { return this.NODE_ENV === 'production' },
  get hasCloudinary() {
    return !!(this.CLOUDINARY_CLOUD_NAME && this.CLOUDINARY_API_KEY && this.CLOUDINARY_API_SECRET)
  },
  get hasWeatherKey() { return !!this.WEATHER_API_KEY },
  get hasAiKey() { return !!this.AI_API_KEY },
  get hasOtpHashSecret() { return !!this.OTP_HASH_SECRET },
  get hasSmtp() {
    return !!(this.SMTP_HOST && this.SMTP_FROM && this.SMTP_USER && this.SMTP_PASSWORD)
  },
  get hasMsg91() { return !!(this.MSG91_AUTH_KEY && this.MSG91_TEMPLATE_ID) },
})
