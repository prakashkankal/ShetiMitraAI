import { apiGetMe, apiLogin, apiLogout, apiRegister } from '../lib/api.js'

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

export async function loginUser({ email, password }) {
  const res = await apiLogin(email, password)
  return res?.data?.user || null
}

export async function registerUser({ name, email, password, preferredLanguage = 'mr' }) {
  const res = await apiRegister(name, email, password, preferredLanguage)
  return res?.data?.user || null
}

export async function logoutUser() {
  await apiLogout()
}
