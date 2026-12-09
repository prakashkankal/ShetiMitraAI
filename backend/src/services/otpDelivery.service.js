import nodemailer from 'nodemailer'
import { config } from '../config/env.js'
import { ApiError } from '../utils/ApiError.js'

let smtpTransporter

export function assertDeliveryConfigured(method) {
  const isConfigured = method === 'email' ? config.hasSmtp : config.hasMsg91
  if (!isConfigured) {
    throw new ApiError(
      503,
      `${method === 'email' ? 'Email' : 'SMS'} verification is not configured on this server.`,
      'OTP_DELIVERY_UNAVAILABLE',
    )
  }
}

function getSmtpTransporter() {
  if (!smtpTransporter) {
    smtpTransporter = nodemailer.createTransport({
      host: config.SMTP_HOST,
      port: config.SMTP_PORT,
      secure: config.SMTP_SECURE,
      auth: { user: config.SMTP_USER, pass: config.SMTP_PASSWORD },
    })
  }
  return smtpTransporter
}

async function sendEmailOtp(destination, code) {
  try {
    await getSmtpTransporter().sendMail({
      from: config.SMTP_FROM,
      to: destination,
      subject: 'Your ShetiMitra AI verification code',
      text: `Your ShetiMitra AI verification code is ${code}. It expires in ${config.OTP_TTL_MINUTES} minutes.`,
      html: `<p>Your ShetiMitra AI verification code is <strong>${code}</strong>.</p><p>It expires in ${config.OTP_TTL_MINUTES} minutes. Do not share this code with anyone.</p>`,
    })
  } catch (error) {
    console.error('[OTP delivery] SMTP delivery failed', { name: error.name, code: error.code })
    throw new ApiError(502, 'The verification email could not be sent. Please try again later.', 'OTP_DELIVERY_FAILED')
  }
}

async function sendSmsOtp(destination, code) {
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 10000)
  try {
    const response = await fetch('https://control.msg91.com/api/v5/flow/', {
      method: 'POST',
      signal: controller.signal,
      headers: {
        authkey: config.MSG91_AUTH_KEY,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        template_id: config.MSG91_TEMPLATE_ID,
        recipients: [{ mobiles: destination.replace(/^\+/, ''), VAR1: code }],
      }),
    })
    const body = await response.json().catch(() => null)
    if (!response.ok || body?.type === 'error') {
      console.error('[OTP delivery] MSG91 rejected OTP delivery', { status: response.status })
      throw new ApiError(502, 'The verification SMS could not be sent. Please try again later.', 'OTP_DELIVERY_FAILED')
    }
  } catch (error) {
    if (error instanceof ApiError) throw error
    console.error('[OTP delivery] MSG91 request failed', { name: error.name, code: error.code })
    throw new ApiError(502, 'The verification SMS could not be sent. Please try again later.', 'OTP_DELIVERY_FAILED')
  } finally {
    clearTimeout(timeout)
  }
}

export async function sendOtp({ method, destination, code }) {
  assertDeliveryConfigured(method)
  if (method === 'email') return sendEmailOtp(destination, code)
  return sendSmsOtp(destination, code)
}
