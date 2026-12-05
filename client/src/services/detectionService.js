import {
  apiCreateDetection,
  apiDeleteDetection,
  apiGetDetection,
  apiGetSampleDetections,
  apiListDetections,
} from '../lib/api.js'

const USER_HISTORY_KEY = 'shetimitra-user-scans'
const LAST_RESULT_KEY = 'shetimitra-last-result'

/**
 * Development mock samples used ONLY when the backend database or AI endpoint
 * is unavailable and the user explicitly chooses "Try Sample Leaf".
 */
export const DEV_MOCK_SAMPLES = [
  {
    id: 'dev-mock-early-blight',
    cropType: 'Tomato',
    diseaseName: 'Tomato Early Blight',
    scientificName: 'Alternaria solani',
    confidence: 92,
    status: 'high',
    simpleSummary:
      'Early Blight is a common fungal infection on tomato leaves that starts as brown spots with rings on older lower leaves.',
    symptoms:
      'Dark brown circular spots with ring-like marks on older lower leaves; edges around spots may turn yellow.',
    culturalControl:
      'Remove affected lower leaves carefully. Water near the roots instead of wetting the leaves.',
    chemicalPrecautions:
      'Spray Mancozeb 75% WP (2.5 g per liter of water) as advised by your local agricultural center.',
    proTip: 'Keep good spacing between plants so air dries the leaves quickly.',
    imageUrl:
      'https://images.unsplash.com/photo-1592841200221-a6898f307baa?w=600&auto=format&fit=crop',
    createdAt: new Date().toISOString(),
    isMockData: true,
    source: 'dev-mock',
  },
  {
    id: 'dev-mock-healthy',
    cropType: 'Tomato',
    diseaseName: 'Healthy Tomato Leaf',
    scientificName: 'Solanum lycopersicum',
    confidence: 96,
    status: 'healthy',
    simpleSummary:
      'Your tomato leaf looks green and healthy with no clear signs of disease.',
    symptoms: 'Even green color, firm leaf surface, and no dark spots or curling.',
    culturalControl:
      'Continue regular watering at the base and balanced fertilizer.',
    chemicalPrecautions: 'No spray needed.',
    proTip: 'Check the undersides of leaves once a week to catch any pests early.',
    imageUrl:
      'https://images.unsplash.com/photo-1518531933037-91b2f5f229cc?w=600&auto=format&fit=crop',
    createdAt: new Date().toISOString(),
    isMockData: true,
    source: 'dev-mock',
  },
]

function normalizeDetection(doc, overrides = {}) {
  return {
    id: doc._id || doc.id,
    cropType: doc.cropType || doc.crop || 'Tomato',
    diseaseName: doc.diseaseName || 'Unknown Condition',
    scientificName: doc.scientificName || '',
    confidence: typeof doc.confidence === 'number' ? doc.confidence : 0,
    status: doc.status || 'uncertain',
    simpleSummary: doc.simpleSummary || doc.symptoms || '',
    symptoms: doc.symptoms || '',
    culturalControl: doc.culturalControl || doc.remedy || '',
    chemicalPrecautions: doc.chemicalPrecautions || '',
    proTip: doc.proTip || '',
    imageUrl: doc.imageUrl || doc.imageThumbnailUrl || '',
    createdAt: doc.createdAt || new Date().toISOString(),
    isMockData: Boolean(doc.isDemo || doc.isMockData || overrides.isMockData),
    source: overrides.source || doc.source || 'api',
  }
}

export function readLocalHistory() {
  try {
    const raw = localStorage.getItem(USER_HISTORY_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.map((d) => normalizeDetection(d, { source: d.source || 'local' })) : []
  } catch {
    return []
  }
}

function writeLocalHistory(list) {
  try {
    localStorage.setItem(USER_HISTORY_KEY, JSON.stringify(list.slice(0, 30)))
  } catch {
    // ignore quota errors
  }
}

export function saveLastResult(record) {
  try {
    sessionStorage.setItem(LAST_RESULT_KEY, JSON.stringify(record))
  } catch {
    // ignore storage errors
  }
}

export function getLastResult() {
  try {
    const raw = sessionStorage.getItem(LAST_RESULT_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function saveLocalDiagnosis(record) {
  const existing = readLocalHistory().filter((item) => item.id !== record.id)
  const updated = [record, ...existing]
  writeLocalHistory(updated)
  saveLastResult(record)
  return record
}

export async function analyzeLeafImage({ file, cropType, language = 'en', previewUrl }) {
  const res = await apiCreateDetection(file, cropType, language)
  if (!res?.data) {
    throw new Error('Empty response from analysis server.')
  }

  const normalized = normalizeDetection(
    {
      ...res.data,
      imageUrl: res.data.imageUrl || previewUrl || '',
    },
    { source: 'api', isMockData: false }
  )

  saveLocalDiagnosis(normalized)
  return normalized
}

export async function fetchSampleLeafCases() {
  try {
    const res = await apiGetSampleDetections()
    if (res?.data && Array.isArray(res.data) && res.data.length > 0) {
      return {
        items: res.data.map((doc) => normalizeDetection(doc, { source: 'sample-db', isMockData: true })),
        isMockData: true,
      }
    }
  } catch {
    // fall back to labeled development mock samples
  }
  return {
    items: DEV_MOCK_SAMPLES,
    isMockData: true,
  }
}

export async function fetchDiagnosisHistory({ isAuthenticated }) {
  const localItems = readLocalHistory()

  if (!isAuthenticated) {
    // Do NOT silently merge backend demo seed records as user's own history.
    return {
      items: localItems,
      source: 'local',
    }
  }

  try {
    const res = await apiListDetections(1, 50)
    const apiItems = (res?.data?.items || []).map((doc) =>
      normalizeDetection(doc, { source: 'api', isMockData: Boolean(doc.isDemo) })
    )
    const apiIds = new Set(apiItems.map((i) => i.id))
    const merged = [...apiItems, ...localItems.filter((l) => !apiIds.has(l.id))]
    merged.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    return {
      items: merged,
      source: 'api',
    }
  } catch (err) {
    return {
      items: localItems,
      source: 'local-fallback',
      error: err.message,
    }
  }
}

export async function fetchDiagnosisById(id) {
  if (!id) return getLastResult()

  const last = getLastResult()
  if (last && last.id === id) return last

  const localMatch = readLocalHistory().find((item) => item.id === id)
  if (localMatch) return localMatch

  if (/^[0-9a-fA-F]{24}$/.test(id)) {
    const res = await apiGetDetection(id)
    if (res?.data) {
      return normalizeDetection(res.data, { source: 'api', isMockData: Boolean(res.data.isDemo) })
    }
  }

  return null
}

export async function deleteDiagnosisById(id) {
  const next = readLocalHistory().filter((item) => item.id !== id)
  writeLocalHistory(next)

  if (typeof id === 'string' && /^[0-9a-fA-F]{24}$/.test(id)) {
    await apiDeleteDetection(id)
  }
}
