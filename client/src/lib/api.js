/**
 * ShetiMitra AI – Frontend API client
 * Wraps fetch with base URL, credentials, JSON parsing, and error normalization.
 */

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1'

class ApiClient {
  constructor(baseUrl) {
    this.baseUrl = baseUrl
  }

  async request(path, options = {}, timeoutMs = 12000) {
    const url = `${this.baseUrl}${path}`
    const controller = new AbortController()
    const timeoutId = window.setTimeout(() => controller.abort(), timeoutMs)
    let response
    try {
      response = await fetch(url, {
        credentials: 'include',
        headers: {
          ...options.headers,
        },
        ...options,
        signal: controller.signal,
      })
    } catch (error) {
      if (error.name === 'AbortError') {
        throw new Error('Server request timed out')
      }
      throw error
    } finally {
      window.clearTimeout(timeoutId)
    }

    let data
    try {
      data = await response.json()
    } catch {
      data = { success: false, message: 'Server returned non-JSON response' }
    }

    if (!response.ok) {
      const err = new Error(data.message || `HTTP ${response.status}`)
      err.code = data.code || 'HTTP_ERROR'
      err.statusCode = response.status
      throw err
    }

    return data
  }

  get(path, params) {
    const url = params
      ? `${path}?${new URLSearchParams(params).toString()}`
      : path
    return this.request(url, { method: 'GET' })
  }

  post(path, body, timeoutMs = 12000) {
    return this.request(path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    }, timeoutMs)
  }

  postFormData(path, formData, timeoutMs = 12000) {
    return this.request(path, {
      method: 'POST',
      body: formData, // no Content-Type header – browser sets multipart boundary
    }, timeoutMs)
  }

  patch(path, body) {
    return this.request(path, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
  }

  delete(path) {
    return this.request(path, { method: 'DELETE' })
  }
}

const api = new ApiClient(BASE_URL)

// ── Auth ──────────────────────────────────────────────────────────────────────

export async function apiRegister(payload) {
  return api.post('/auth/register', payload)
}

export async function apiVerifyRegistration(challengeId, code) {
  return api.post('/auth/register/verify', { challengeId, code })
}

export async function apiResendRegistrationCode(challengeId) {
  return api.post('/auth/register/resend', { challengeId })
}

export async function apiLogin(identifier, password) {
  return api.post('/auth/login', { identifier, password })
}

export async function apiLogout() {
  return api.post('/auth/logout', {})
}

export async function apiGetMe() {
  return api.get('/auth/me')
}

export async function apiUpdateProfile(profile) {
  return api.patch('/auth/profile', profile)
}

export async function apiBeginContactChange(contact) {
  return api.post('/auth/contact/change', contact)
}

export async function apiVerifyContactChange(challengeId, code) {
  return api.post('/auth/contact/verify', { challengeId, code })
}

export async function apiResendContactChangeCode(challengeId) {
  return api.post('/auth/contact/resend', { challengeId })
}

// ── Detections ────────────────────────────────────────────────────────────────

export async function apiCreateDetection(imageFile, cropType, selectedLanguage = 'en') {
  const form = new FormData()
  form.append('image', imageFile)
  form.append('cropType', cropType)
  form.append('selectedLanguage', selectedLanguage)
  return api.postFormData('/detections', form, 190000)
}

export async function apiListDetections(page = 1, limit = 20) {
  return api.get('/detections', { page, limit })
}

export async function apiGetSampleDetections() {
  return api.get('/detections/samples')
}

export async function apiGetDetection(id) {
  return api.get(`/detections/${id}`)
}

export async function apiGetDetectionChat(scanId) {
  return api.get(`/detections/${scanId}/chat`)
}

export async function apiPostDetectionChat(scanId, question, language = 'en') {
  const path = scanId ? `/detections/${scanId}/chat` : '/detections/chat'
  return api.post(path, { question, language }, 130000)
}

export async function apiDeleteDetection(id) {
  return api.delete(`/detections/${id}`)
}

// ── Crops / Disease DB ────────────────────────────────────────────────────────

export async function apiListCrops(cropFilter) {
  return api.get('/crops', cropFilter ? { crop: cropFilter } : undefined)
}

export async function apiGetCrop(id) {
  return api.get(`/crops/${id}`)
}

// ── Weather ───────────────────────────────────────────────────────────────────

export async function apiGetWeather(location = 'Pune', options = {}) {
  const params = {
    location,
    crop: options.crop || 'Tomato',
  }
  if (options.forceRefresh) params.refresh = 'true'
  return api.get('/weather', params)
}

// ── Voice Assistant Module ────────────────────────────────────────────────────

export async function apiVoiceHealth() {
  return api.get('/voice/health')
}

export async function apiVoiceChat(text, language = 'en') {
  return api.post('/voice/chat', { text, language }, 130000)
}

export async function apiVoiceUpload(audioBlob, language = 'en') {
  const form = new FormData()
  form.append('audio', audioBlob, 'recording.webm')
  form.append('language', language)
  return api.postFormData('/voice', form)
}

// ── Health ────────────────────────────────────────────────────────────────────

export async function apiHealthCheck() {
  return api.get('/health')
}

export default api
