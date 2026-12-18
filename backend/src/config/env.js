import 'dotenv/config'

import path from 'node:path'
import { fileURLToPath } from 'node:url'

const BACKEND_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')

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

function positiveIntegerEnv(key, fallback, min, max) {
  const raw = process.env[key]
  if (raw === undefined || raw === '') return fallback
  const value = Number(raw)
  if (!Number.isSafeInteger(value) || value < min || value > max) {
    throw new Error(`${key} must be an integer between ${min} and ${max}`)
  }
  return value
}

function boundedNumberEnv(key, fallback, min, max) {
  const raw = process.env[key]
  if (raw === undefined || raw === '') return fallback
  const value = Number(raw)
  if (!Number.isFinite(value) || value < min || value > max) {
    throw new Error(`${key} must be a number between ${min} and ${max}`)
  }
  return value
}

function booleanEnv(key, fallback) {
  const raw = process.env[key]
  if (raw === undefined || raw === '') return fallback
  return ['true', '1', 'yes', 'on'].includes(raw.trim().toLowerCase())
}

function frontendOrigins(value) {
  return value
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean)
}

export const config = Object.freeze({
  NODE_ENV: optionalEnv('NODE_ENV', 'development'),
  PORT: parseInt(optionalEnv('PORT', '5000'), 10),
  FRONTEND_URL: optionalEnv('FRONTEND_URL', 'http://localhost:5173'),
  FRONTEND_URLS: frontendOrigins(optionalEnv('FRONTEND_URL', 'http://localhost:5173')),
  COOKIE_SECURE: booleanEnv('COOKIE_SECURE', optionalEnv('NODE_ENV', 'development') === 'production'),
  COOKIE_SAME_SITE: optionalEnv(
    'COOKIE_SAME_SITE',
    optionalEnv('NODE_ENV', 'development') === 'production' ? 'none' : 'strict',
  ),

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
  GEMINI_API_KEY: optionalEnv('GEMINI_API_KEY', optionalEnv('AI_API_KEY')),
  GEMINI_MODEL: optionalEnv('GEMINI_MODEL', optionalEnv('AI_MODEL', 'gemini-3.6-flash')),
  GEMINI_REQUEST_TIMEOUT_MS: positiveIntegerEnv('GEMINI_REQUEST_TIMEOUT_MS', 60000, 1000, 120000),
  DISEASE_CONFIDENCE_THRESHOLD_PCT: boundedNumberEnv('DISEASE_CONFIDENCE_THRESHOLD_PCT', 65, 0, 100),
  ML_PYTHON_EXECUTABLE: optionalEnv('ML_PYTHON_EXECUTABLE', path.join(
    BACKEND_ROOT,
    '..',
    'ml-model',
    '.venv',
    process.platform === 'win32' ? 'Scripts/python.exe' : 'bin/python',
  )),

  get isProduction() { return this.NODE_ENV === 'production' },
  get hasCloudinary() {
    return !!(this.CLOUDINARY_CLOUD_NAME && this.CLOUDINARY_API_KEY && this.CLOUDINARY_API_SECRET)
  },
  get hasWeatherKey() { return !!this.WEATHER_API_KEY },
  get hasGeminiKey() { return !!this.GEMINI_API_KEY },
  get hasAiKey() { return this.hasGeminiKey },
  get hasOtpHashSecret() { return !!this.OTP_HASH_SECRET },
  get hasSmtp() {
    return !!(this.SMTP_HOST && this.SMTP_FROM && this.SMTP_USER && this.SMTP_PASSWORD)
  },
  get hasMsg91() { return !!(this.MSG91_AUTH_KEY && this.MSG91_TEMPLATE_ID) },
})
