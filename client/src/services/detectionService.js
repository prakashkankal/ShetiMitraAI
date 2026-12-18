import {
  apiCreateDetection,
  apiDeleteDetection,
  apiGetDetection,
  apiGetSampleDetections,
  apiListDetections,
} from '../lib/api.js'
import { DISEASE_CATALOG } from './diseaseFallbackCatalog.js'

const USER_HISTORY_KEY = 'shetimitra-user-scans'
const LAST_RESULT_KEY = 'shetimitra-last-result'
const SCAN_ARCHIVE_DB = 'shetimitra-scan-archive'
const SCAN_ARCHIVE_STORE = 'scans'
const archivedImageUrls = new Map()

const FIXED_DIAGNOSIS_TRANSLATIONS = {
  'healthy tomato foliage': {
    mr: {
      diseaseName: 'टोमॅटोची निरोगी पाने',
      symptoms: 'पाने एकसमान हिरवी असून त्यावर ठळक डाग किंवा वाकडेपणा दिसत नाही.',
      culturalControl: 'मुळाशी नियमित पाणी द्या आणि संतुलित पोषण ठेवा.',
      chemicalPrecautions: 'रासायनिक फवारणीची गरज नाही.',
      proTip: 'समस्या लवकर ओळखण्यासाठी खालच्या पानांची खालची बाजू आठवड्यातून एकदा तपासा.',
    },
    hi: {
      diseaseName: 'स्वस्थ टमाटर की पत्तियाँ',
      symptoms: 'पत्तियाँ एकसमान हरी हैं और उन पर स्पष्ट धब्बे या मुड़ाव नहीं दिखता।',
      culturalControl: 'जड़ों में नियमित पानी दें और संतुलित पोषण बनाए रखें।',
      chemicalPrecautions: 'रासायनिक छिड़काव की आवश्यकता नहीं है।',
      proTip: 'समस्या जल्दी पहचानने के लिए निचली पत्तियों की नीचे वाली सतह सप्ताह में एक बार देखें।',
    },
  },
  'healthy potato foliage': {
    mr: {
      diseaseName: 'बटाट्याची निरोगी पाने',
      symptoms: 'पाने एकसमान हिरवी असून त्यावर ठळक डाग किंवा वाकडेपणा दिसत नाही.',
      culturalControl: 'सिंचन आणि पोषण संतुलित ठेवा.',
      chemicalPrecautions: 'रासायनिक फवारणीची गरज नाही.',
      proTip: 'किडी किंवा रोगासाठी पानांच्या खालच्या बाजूची नियमित तपासणी करा.',
    },
    hi: {
      diseaseName: 'स्वस्थ आलू की पत्तियाँ',
      symptoms: 'पत्तियाँ एकसमान हरी हैं और उन पर स्पष्ट धब्बे या मुड़ाव नहीं दिखता।',
      culturalControl: 'सिंचाई और पोषण संतुलित रखें।',
      chemicalPrecautions: 'रासायनिक छिड़काव की आवश्यकता नहीं है।',
      proTip: 'कीट या रोग के लिए पत्तियों की निचली सतह नियमित रूप से जाँचें।',
    },
  },
  'diseased cotton leaf': {
    mr: {
      diseaseName: 'कापसाचे बाधित पान',
      symptoms: 'कापसाच्या पानावर डाग, रंगबदल किंवा असामान्य नुकसान दिसते.',
      culturalControl: 'जास्त बाधित पाने काढा, हवा खेळती ठेवा आणि जवळच्या झाडांची पाहणी करा.',
      chemicalPrecautions: 'विशिष्ट रोग ओळखल्यानंतरच स्थानिक मान्यताप्राप्त पीक-संरक्षण उत्पादन वापरा.',
      proTip: 'रसायने वापरण्यापूर्वी स्थानिक कृषी तज्ज्ञांचा सल्ला घ्या.',
    },
    hi: {
      diseaseName: 'रोगग्रस्त कपास का पत्ता',
      symptoms: 'कपास के पत्ते पर धब्बे, रंग बदलना या असामान्य क्षति दिखाई देती है।',
      culturalControl: 'बहुत प्रभावित पत्तियाँ हटाएँ, हवा का आवागमन रखें और पास के पौधों की जाँच करें।',
      chemicalPrecautions: 'विशिष्ट रोग की पहचान के बाद ही स्थानीय रूप से स्वीकृत फसल-सुरक्षा उत्पाद उपयोग करें।',
      proTip: 'रसायन उपयोग करने से पहले स्थानीय कृषि विशेषज्ञ से सलाह लें।',
    },
  },
  'diseased cotton plant': {
    mr: {
      diseaseName: 'कापसाचे बाधित झाड',
      symptoms: 'झाडावर पानांचे नुकसान किंवा असामान्य वाढ दिसू शकते.',
      culturalControl: 'जास्त बाधित झाडे काढा आणि कीटक वाहकांवर लक्ष ठेवा.',
      chemicalPrecautions: 'प्रत्येक कापूस रोगासाठी एकच उपचार लागू होत नाही; आधी स्थानिक निदान घ्या.',
      proTip: 'फक्त पानांची नव्हे तर संपूर्ण झाडाची पाहणी करा.',
    },
    hi: {
      diseaseName: 'रोगग्रस्त कपास का पौधा',
      symptoms: 'पौधे पर पत्तियों को नुकसान या असामान्य बढ़वार दिख सकती है।',
      culturalControl: 'बहुत प्रभावित पौधे हटाएँ और रोग फैलाने वाले कीटों पर नज़र रखें।',
      chemicalPrecautions: 'हर कपास रोग का एक जैसा उपचार नहीं होता; पहले स्थानीय निदान कराएँ।',
      proTip: 'केवल पत्तियों की नहीं, पूरे पौधे की जाँच करें।',
    },
  },
  'fresh cotton leaf': {
    mr: {
      diseaseName: 'कापसाचे निरोगी पान',
      symptoms: 'पानावर ठळक डाग किंवा रंगबदल दिसत नाही.',
      culturalControl: 'सिंचन आणि पोषण संतुलित ठेवा.',
      chemicalPrecautions: 'रासायनिक फवारणीची गरज नाही.',
      proTip: 'किडींसाठी पानांच्या खालच्या बाजूची नियमित तपासणी करा.',
    },
    hi: {
      diseaseName: 'स्वस्थ कपास का पत्ता',
      symptoms: 'पत्ते पर स्पष्ट धब्बे या रंग बदल नहीं दिखता।',
      culturalControl: 'सिंचाई और पोषण संतुलित रखें।',
      chemicalPrecautions: 'रासायनिक छिड़काव की आवश्यकता नहीं है।',
      proTip: 'कीटों के लिए पत्तियों की निचली सतह नियमित रूप से जाँचें।',
    },
  },
  'healthy cotton plant': {
    mr: {
      diseaseName: 'कापसाचे निरोगी झाड',
      symptoms: 'कापसाची पाने आणि झाडाची वाढ निरोगी दिसते.',
      culturalControl: 'नियमित पाहणी आणि संतुलित पीक व्यवस्थापन सुरू ठेवा.',
      chemicalPrecautions: 'रासायनिक फवारणीची गरज नाही.',
      proTip: 'एकात्मिक कीड व्यवस्थापन करा आणि अनावश्यक फवारणी टाळा.',
    },
    hi: {
      diseaseName: 'स्वस्थ कपास का पौधा',
      symptoms: 'कपास की पत्तियाँ और पौधे की बढ़वार स्वस्थ दिखती है।',
      culturalControl: 'नियमित निगरानी और संतुलित फसल प्रबंधन जारी रखें।',
      chemicalPrecautions: 'रासायनिक छिड़काव की आवश्यकता नहीं है।',
      proTip: 'एकीकृत कीट प्रबंधन अपनाएँ और अनावश्यक छिड़काव से बचें।',
    },
  },
}

const UNCERTAIN_RESULT_TRANSLATIONS = {
  tomato: {
    mr: {
      diseaseName: 'टोमॅटोच्या पानाचा अनिश्चित नमुना',
      scientificName: 'मॉडेलची खात्री कमी',
      symptoms: 'फोटो स्पष्ट नसल्यामुळे विशिष्ट रोगाची खात्रीशीर ओळख करता आली नाही.',
      culturalControl: 'दिवसाच्या उजेडात, सावली किंवा चकाकी नसताना पानाचा जवळून स्पष्ट फोटो घ्या.',
      proTip: 'पान फोटोच्या मध्यभागी ठेवा आणि गरज असल्यास स्थानिक कृषी केंद्राचा सल्ला घ्या.',
    },
    hi: {
      diseaseName: 'टमाटर की पत्ती का अनिश्चित नमूना',
      scientificName: 'मॉडल का भरोसा कम है',
      symptoms: 'फोटो साफ न होने के कारण किसी विशेष रोग की पुष्टि नहीं हो सकी।',
      culturalControl: 'दिन की रोशनी में, बिना छाया या चमक के, पत्ती का पास से साफ फोटो लें।',
      proTip: 'पत्ती को फोटो के बीच में रखें और ज़रूरत हो तो स्थानीय कृषि केंद्र से सलाह लें।',
    },
  },
  potato: {
    mr: {
      diseaseName: 'बटाट्याच्या पानाचा अनिश्चित नमुना',
      scientificName: 'मॉडेलची खात्री कमी',
      symptoms: 'फोटो स्पष्ट नसल्यामुळे विशिष्ट रोगाची खात्रीशीर ओळख करता आली नाही.',
      culturalControl: 'दिवसाच्या उजेडात, सावली किंवा चकाकी नसताना पानाचा जवळून स्पष्ट फोटो घ्या.',
      proTip: 'पान फोटोच्या मध्यभागी ठेवा आणि गरज असल्यास स्थानिक कृषी केंद्राचा सल्ला घ्या.',
    },
    hi: {
      diseaseName: 'आलू की पत्ती का अनिश्चित नमूना',
      scientificName: 'मॉडल का भरोसा कम है',
      symptoms: 'फोटो साफ न होने के कारण किसी विशेष रोग की पुष्टि नहीं हो सकी।',
      culturalControl: 'दिन की रोशनी में, बिना छाया या चमक के, पत्ती का पास से साफ फोटो लें।',
      proTip: 'पत्ती को फोटो के बीच में रखें और ज़रूरत हो तो स्थानीय कृषि केंद्र से सलाह लें।',
    },
  },
  cotton: {
    mr: {
      diseaseName: 'कापसाच्या पानाचा अनिश्चित नमुना',
      scientificName: 'मॉडेलची खात्री कमी',
      symptoms: 'फोटो स्पष्ट नसल्यामुळे विशिष्ट रोगाची खात्रीशीर ओळख करता आली नाही.',
      culturalControl: 'दिवसाच्या उजेडात, सावली किंवा चकाकी नसताना पानाचा जवळून स्पष्ट फोटो घ्या.',
      proTip: 'पान फोटोच्या मध्यभागी ठेवा आणि गरज असल्यास स्थानिक कृषी केंद्राचा सल्ला घ्या.',
    },
    hi: {
      diseaseName: 'कपास की पत्ती का अनिश्चित नमूना',
      scientificName: 'मॉडल का भरोसा कम है',
      symptoms: 'फोटो साफ न होने के कारण किसी विशेष रोग की पुष्टि नहीं हो सकी।',
      culturalControl: 'दिन की रोशनी में, बिना छाया या चमक के, पत्ती का पास से साफ फोटो लें।',
      proTip: 'पत्ती को फोटो के बीच में रखें और ज़रूरत हो तो स्थानीय कृषि केंद्र से सलाह लें।',
    },
  },
}

function normalizeDiseaseName(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/[^a-z0-9\u0900-\u097f]+/g, ' ')
    .trim()
    .replace(/\s+/g, ' ')
}

function findLocalizedDisease(cropType, name) {
  const crop = normalizeDiseaseName(cropType)
  const normalizedName = normalizeDiseaseName(name)
  if (!normalizedName) return null

  return DISEASE_CATALOG.find((entry) => {
    if (entry.crop !== crop) return false
    const labels = [
      ...Object.values(entry.title),
      entry.scientificName,
      ...(entry.aliases || []),
    ]
    return labels.some((label) => normalizeDiseaseName(label) === normalizedName)
  }) || null
}

export function localizeDetection(result, language) {
  if (!['mr', 'hi'].includes(language)) return result

  const crop = normalizeDiseaseName(result.cropType)
  const predictions = (result.predictions || []).map((prediction) => {
    const entry = findLocalizedDisease(crop, prediction.name)
    const fixed = FIXED_DIAGNOSIS_TRANSLATIONS[normalizeDiseaseName(prediction.name)]?.[language]
    return {
      ...prediction,
      name: entry?.title[language] || fixed?.diseaseName || prediction.name,
    }
  })

  if (result.status === 'unsupported') {
    const fixed = FIXED_DIAGNOSIS_TRANSLATIONS[normalizeDiseaseName(result.diseaseName)]?.[language]
    return {
      ...result,
      diseaseName: fixed?.diseaseName || result.diseaseName,
      predictions,
    }
  }

  if (result.status === 'uncertain' || result.confidence < (result.confidenceThreshold ?? 65)) {
    const localized = UNCERTAIN_RESULT_TRANSLATIONS[crop]?.[language]
    if (!localized) return { ...result, predictions }
    return {
      ...result,
      ...localized,
      simpleSummary: localized.symptoms,
      chemicalPrecautions: '',
      predictions,
    }
  }

  const disease = findLocalizedDisease(crop, result.diseaseName)
  if (disease) {
    const symptoms = disease.sections.symptoms?.[language] || disease.sections.symptoms?.en || result.symptoms
    return {
      ...result,
      diseaseName: disease.title[language] || disease.title.en,
      scientificName: disease.scientificName || result.scientificName,
      symptoms,
      simpleSummary: !result.simpleSummary || result.simpleSummary === result.symptoms
        ? symptoms
        : result.simpleSummary,
      culturalControl: disease.sections.prevention?.[language]
        || disease.sections.prevention?.en
        || result.culturalControl,
      chemicalPrecautions: '',
      proTip: '',
      predictions,
    }
  }

  const fixed = FIXED_DIAGNOSIS_TRANSLATIONS[normalizeDiseaseName(result.diseaseName)]?.[language]
  return fixed
    ? { ...result, ...fixed, simpleSummary: fixed.symptoms, predictions }
    : { ...result, predictions }
}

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
    chemicalPrecautions: '',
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
  const rawId = doc._id || doc.id
  const id = rawId?.toString?.() || rawId
  const scanId = doc.scanId || (/^[\da-f]{24}$/i.test(String(id || '')) ? String(id) : null)
  const persisted = doc.persisted === undefined ? Boolean(scanId) : Boolean(doc.persisted)
  return {
    id,
    scanId,
    persisted,
    chatAvailable: doc.chatAvailable === undefined
      ? Boolean(persisted && doc.userId)
      : Boolean(doc.chatAvailable),
    cropType: doc.cropType || doc.crop || 'Tomato',
    diseaseName: doc.diseaseName || 'Unknown Condition',
    scientificName: doc.scientificName || '',
    confidence: typeof doc.confidence === 'number' ? doc.confidence : 0,
    confidenceThreshold: typeof doc.confidenceThreshold === 'number' ? doc.confidenceThreshold : 65,
    modelSource: doc.modelSource || '',
    status: doc.status || 'uncertain',
    simpleSummary: doc.simpleSummary || doc.symptoms || '',
    symptoms: doc.symptoms || '',
    culturalControl: doc.culturalControl || doc.remedy || '',
    chemicalPrecautions: '',
    proTip: doc.proTip || '',
    predictions: Array.isArray(doc.predictions) ? doc.predictions : [],
    imageUrl: doc.imageUrl || doc.imageThumbnailUrl || '',
    createdAt: doc.createdAt || new Date().toISOString(),
    isMockData: Boolean(doc.isDemo || doc.isMockData || overrides.isMockData),
    source: overrides.source || doc.source || 'api',
  }
}

export function createLocalScanId() {
  const suffix = typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`
  return `local-${suffix}`
}

function openScanArchive() {
  if (typeof indexedDB === 'undefined') {
    return Promise.reject(new Error('Browser storage is unavailable.'))
  }

  return new Promise((resolve, reject) => {
    const request = indexedDB.open(SCAN_ARCHIVE_DB, 1)
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(SCAN_ARCHIVE_STORE)) {
        request.result.createObjectStore(SCAN_ARCHIVE_STORE, { keyPath: 'id' })
      }
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error || new Error('Could not open browser storage.'))
    request.onblocked = () => reject(new Error('Browser storage is busy. Please reload and try again.'))
  })
}

function readScanArchive(id) {
  return openScanArchive().then((db) => new Promise((resolve, reject) => {
    const transaction = db.transaction(SCAN_ARCHIVE_STORE, 'readonly')
    const request = transaction.objectStore(SCAN_ARCHIVE_STORE).get(id)
    request.onsuccess = () => resolve(request.result || null)
    request.onerror = () => reject(request.error || new Error('Could not read saved scan data.'))
    transaction.oncomplete = () => db.close()
    transaction.onerror = () => {
      db.close()
      reject(transaction.error || new Error('Could not read saved scan data.'))
    }
    transaction.onabort = () => {
      db.close()
      reject(transaction.error || new Error('Could not read saved scan data.'))
    }
  }))
}

async function deleteScanArchive(id) {
  if (typeof indexedDB === 'undefined') return
  const db = await openScanArchive()
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(SCAN_ARCHIVE_STORE, 'readwrite')
    transaction.objectStore(SCAN_ARCHIVE_STORE).delete(id)
    transaction.oncomplete = () => {
      db.close()
      const imageUrl = archivedImageUrls.get(id)
      if (imageUrl) URL.revokeObjectURL(imageUrl)
      archivedImageUrls.delete(id)
      resolve()
    }
    transaction.onerror = () => {
      db.close()
      reject(transaction.error || new Error('Could not delete saved scan data.'))
    }
    transaction.onabort = () => {
      db.close()
      reject(transaction.error || new Error('Could not delete saved scan data.'))
    }
  })
}

export async function saveScanArchive(record, { imageFile, conversation } = {}) {
  if (!record?.id) {
    throw new Error('A scan ID is required to save its image and conversation.')
  }

  const db = await openScanArchive()
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(SCAN_ARCHIVE_STORE, 'readwrite')
    const store = transaction.objectStore(SCAN_ARCHIVE_STORE)
    const request = store.get(record.id)
    let failed = false

    const fail = (error) => {
      if (failed) return
      failed = true
      db.close()
      reject(error)
    }

    request.onsuccess = () => {
      const previous = request.result
      store.put({
        id: record.id,
        imageBlob: imageFile || previous?.imageBlob || null,
        conversation: Array.isArray(conversation)
          ? conversation
          : previous?.conversation || [],
      })
    }
    request.onerror = () => fail(request.error || new Error('Could not save scan data.'))
    transaction.oncomplete = () => {
      db.close()
      resolve(record)
    }
    transaction.onerror = () => fail(transaction.error || new Error('Could not save scan data.'))
    transaction.onabort = () => fail(transaction.error || new Error('Could not save scan data.'))
  })
}

async function hydrateArchive(record) {
  if (!record.id) return { ...record, conversation: [] }

  try {
    const archive = await readScanArchive(record.id)
    const archivedImageUrl = archive?.imageBlob
      ? archivedImageUrls.get(record.id) || URL.createObjectURL(archive.imageBlob)
      : ''
    if (archivedImageUrl && !archivedImageUrls.has(record.id)) {
      archivedImageUrls.set(record.id, archivedImageUrl)
    }

    return {
      ...record,
      imageUrl: archivedImageUrl || (record.imageUrl?.startsWith('blob:') ? '' : record.imageUrl),
      conversation: Array.isArray(archive?.conversation) ? archive.conversation : [],
    }
  } catch {
    return { ...record, archiveLoadError: true }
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
  } catch (error) {
    throw new Error(`Could not save diagnosis history: ${error.message || 'browser storage is unavailable.'}`)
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
  const savedRecord = record.id ? record : { ...record, id: createLocalScanId() }
  const existing = readLocalHistory().filter((item) => item.id !== savedRecord.id)
  const updated = [savedRecord, ...existing]
  writeLocalHistory(updated)
  saveLastResult(savedRecord)
  return savedRecord
}

export async function saveScanHistory(record, options = {}) {
  const savedRecord = saveLocalDiagnosis(record)
  await saveScanArchive(savedRecord, options)
  return savedRecord
}

export async function analyzeLeafImage({ file, cropType, language = 'en', previewUrl }) {
  const res = await apiCreateDetection(file, cropType, language)
  if (!res?.data) {
    throw new Error('Empty response from analysis server.')
  }

  const normalized = localizeDetection(normalizeDetection(
    {
      ...res.data,
      imageUrl: res.data.imageUrl || (previewUrl?.startsWith('blob:') ? '' : previewUrl) || '',
    },
    { source: 'api', isMockData: false }
  ), language)

  return { ...normalized, id: normalized.id || createLocalScanId() }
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
      items: await Promise.all(localItems.map(hydrateArchive)),
      source: 'local',
    }
  }

  try {
    const res = await apiListDetections(1, 50)
    const apiItems = (res?.data?.items || []).map((doc) =>
      normalizeDetection(doc, { source: 'api', isMockData: Boolean(doc.isDemo) })
    )
    const apiIds = new Set(apiItems.map((i) => i.id))
    const localById = new Map(localItems.map((item) => [item.id, item]))
    const merged = [
      ...apiItems.map((item) => ({ ...localById.get(item.id), ...item })),
      ...localItems.filter((item) => !apiIds.has(item.id)),
    ]
    merged.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    return {
      items: await Promise.all(merged.map(hydrateArchive)),
      source: 'api',
    }
  } catch (err) {
    return {
      items: await Promise.all(localItems.map(hydrateArchive)),
      source: 'local-fallback',
      error: err.message,
    }
  }
}

export async function fetchDiagnosisById(id) {
  if (!id) {
    const last = getLastResult()
    return last ? hydrateArchive(last) : null
  }

  const localMatch = readLocalHistory().find((item) => item.id === id)
  if (localMatch) return hydrateArchive(localMatch)

  const last = getLastResult()
  if (last && last.id === id) return hydrateArchive(last)

  if (/^[0-9a-fA-F]{24}$/.test(id)) {
    const res = await apiGetDetection(id)
    if (res?.data) {
      return hydrateArchive(normalizeDetection(res.data, { source: 'api', isMockData: Boolean(res.data.isDemo) }))
    }
  }

  return null
}

export async function deleteDiagnosisById(id) {
  const next = readLocalHistory().filter((item) => item.id !== id)
  try {
    writeLocalHistory(next)
  } catch (error) {
    const deleteError = new Error(error.message)
    deleteError.localHistoryRemoved = false
    throw deleteError
  }

  try {
    await deleteScanArchive(id)
    if (typeof id === 'string' && /^[0-9a-fA-F]{24}$/.test(id)) {
      await apiDeleteDetection(id)
    }
  } catch (error) {
    const deleteError = new Error(error.message || 'Could not fully delete saved scan data.')
    deleteError.localHistoryRemoved = true
    throw deleteError
  }
}
