import {
  apiBeginContactChange,
  apiGetMe,
  apiLogin,
  apiLogout,
  apiRegister,
  apiResendContactChangeCode,
  apiResendRegistrationCode,
  apiUpdateProfile,
  apiVerifyContactChange,
  apiVerifyRegistration,
} from '../lib/api.js'

const PROFILE_PREFS_KEY = 'shetimitra-profile-prefs'

export function getLocalFarmProfile() {
  try {
    const raw = localStorage.getItem(PROFILE_PREFS_KEY)
    if (raw) return JSON.parse(raw)
  } catch {
    // ignore storage read error
  }
  return {
    farmerName: '',
    district: localStorage.getItem('shetimitra-district') || 'Pune',
    primaryCrop: 'Tomato',
  }
}

export function saveLocalFarmProfile(prefs) {
  try {
    localStorage.setItem(PROFILE_PREFS_KEY, JSON.stringify(prefs))
    if (prefs.district) {
      localStorage.setItem('shetimitra-district', prefs.district)
    }
  } catch {
    // ignore storage write error
  }
}

export async function fetchCurrentUser() {
  try {
    const res = await apiGetMe()
    return res?.data || null
  } catch (err) {
    if (err.statusCode === 401) return null
    throw err
  }
}

export async function loginUser({ identifier, password }) {
  const res = await apiLogin(identifier, password)
  return res?.data?.user || null
}

export async function registerUser(payload) {
  const res = await apiRegister(payload)
  return res?.data || null
}

export async function verifyRegistrationUser({ challengeId, code }) {
  const res = await apiVerifyRegistration(challengeId, code)
  return res?.data?.user || null
}

export async function resendRegistrationCode(challengeId) {
  const res = await apiResendRegistrationCode(challengeId)
  return res?.data || null
}

export async function updateUserProfile(profile) {
  const res = await apiUpdateProfile(profile)
  return res?.data || null
}

export async function beginUserContactChange(contact) {
  const res = await apiBeginContactChange(contact)
  return res?.data || null
}

export async function verifyUserContactChange({ challengeId, code }) {
  const res = await apiVerifyContactChange(challengeId, code)
  return res?.data || null
}

export async function resendUserContactChange(challengeId) {
  const res = await apiResendContactChangeCode(challengeId)
  return res?.data || null
}

export async function logoutUser() {
  await apiLogout()
}
