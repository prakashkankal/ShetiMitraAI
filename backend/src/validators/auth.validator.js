import { z } from 'zod'

const emailSchema = z.string().trim().email('Invalid email address').toLowerCase()

const mobileSchema = z
  .string()
  .trim()
  .refine((value) => {
    const digits = value.replace(/\D/g, '')
    return digits.length >= 7 && digits.length <= 15 && (value.startsWith('+') || digits.length === 10)
  }, 'Enter a valid mobile number (10 digits or an international number with country code)')

function exactlyOneContact(value, context) {
  const hasEmail = Boolean(value.email)
  const hasMobile = Boolean(value.mobile)
  if (hasEmail === hasMobile) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'Provide either an email address or a mobile number',
      path: ['email'],
    })
  }
}

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100),
    email: emailSchema.optional(),
    mobile: mobileSchema.optional(),
    password: z.string().min(8, 'Password must be at least 8 characters').max(128),
    preferredLanguage: z.enum(['mr', 'hi', 'en']).optional(),
    district: z.string().trim().max(100).optional(),
    farmSize: z.coerce.number().min(0).max(100000).optional(),
  })
  .superRefine(exactlyOneContact)

export const loginSchema = z
  .object({
    identifier: z.string().trim().min(1, 'Email or mobile number is required').max(254).optional(),
    email: emailSchema.optional(),
    password: z.string().min(1, 'Password is required').max(128),
  })
  .refine((value) => Boolean(value.identifier || value.email), {
    message: 'Email or mobile number is required',
    path: ['identifier'],
  })

export const challengeIdSchema = z.object({
  challengeId: z.string().regex(/^[a-f\d]{24}$/i, 'Invalid verification request'),
})

export const verifyOtpSchema = challengeIdSchema.extend({
  code: z.string().regex(/^\d{6}$/, 'Enter the 6-digit verification code'),
})

export const contactChangeSchema = z
  .object({
    email: emailSchema.optional(),
    mobile: mobileSchema.optional(),
  })
  .superRefine(exactlyOneContact)

export const profileUpdateSchema = z
  .object({
    name: z.string().trim().min(2).max(100).optional(),
    district: z.string().trim().max(100).optional(),
    farmSize: z.number().min(0).max(100000).nullable().optional(),
    preferredLanguage: z.enum(['mr', 'hi', 'en']).optional(),
  })
  .refine((value) => Object.keys(value).length > 0, 'At least one profile field is required')
