import { execFile } from 'node:child_process'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'
import { config } from '../config/env.js'
import { ML_PYTHON_EXECUTABLE } from './mlRuntime.js'
import { generateGeminiContent, GeminiRequestError } from './gemini.service.js'
import { findDiseaseKnowledge } from './diseaseAdvisoryCatalog.js'
import { TOMATO_ADVISORY_MAP, formatPredictionName } from './tomatoAdvisoryMap.js'
import { POTATO_ADVISORY_MAP } from './potatoAdvisoryMap.js'
import { COTTON_ADVISORY_MAP } from './cottonAdvisoryMap.js'

const execFileAsync = promisify(execFile)
const LOCAL_MODEL_TIMEOUT_MS = 60000
const __dirname = path.dirname(fileURLToPath(import.meta.url))
const REPO_ROOT = path.resolve(__dirname, '../../..')
const PREDICT_SCRIPT = path.join(REPO_ROOT, 'ml-model', 'predict_tomato.py')
const CHECKPOINT_PATH = path.join(REPO_ROOT, 'ml-model', 'artifacts', 'tomato_mobilenetv3_best.pth')
const POTATO_PREDICT_SCRIPT = path.join(REPO_ROOT, 'ml-model', 'predict_crop.py')
const POTATO_CHECKPOINT_PATH = path.join(REPO_ROOT, 'ml-model', 'artifacts', 'potato_mobilenetv3_best.pth')
const COTTON_PREDICT_SCRIPT = path.join(REPO_ROOT, 'ml-model', 'predict_crop.py')
const COTTON_CHECKPOINT_PATH = path.join(REPO_ROOT, 'ml-model', 'artifacts', 'cotton_mobilenetv3_best.pth')

const UNSUPPORTED_CLASS_COPY = {
  en: {
    symptoms: 'This broad model class does not identify a specific disease, so it is not a confirmed diagnosis.',
    care: 'Take a clear photo of the whole plant and a close-up of the affected area, then ask a local agricultural adviser to identify the problem.',
    tip: 'Do not apply a pesticide based only on this broad model class.',
  },
  mr: {
    symptoms: 'या व्यापक मॉडेल वर्गातून विशिष्ट रोग ओळखता येत नाही; हा निश्चित निदान नाही.',
    care: 'संपूर्ण झाडाचा आणि बाधित भागाचा स्पष्ट फोटो घेऊन स्थानिक कृषी तज्ज्ञांकडून समस्या ओळखून घ्या.',
    tip: 'या व्यापक मॉडेल वर्गावरून कीटकनाशक वापरू नका.',
  },
  hi: {
    symptoms: 'इस व्यापक मॉडल वर्ग से किसी विशिष्ट रोग की पहचान नहीं होती; यह पक्का निदान नहीं है।',
    care: 'पूरे पौधे और प्रभावित हिस्से की साफ फोटो लेकर स्थानीय कृषि सलाहकार से समस्या की पहचान करवाएँ।',
    tip: 'इस व्यापक मॉडल वर्ग के आधार पर कीटनाशक न डालें।',
  },
}

async function fileExists(filePath) {
  try {
    await fs.access(filePath)
    return true
  } catch {
    return false
  }
}

async function runLocalTomatoModel(imageBuffer, language) {
  if (process.env.NODE_ENV === 'test') return null

  const [hasPython, hasScript, hasCheckpoint] = await Promise.all([
    fileExists(ML_PYTHON_EXECUTABLE),
    fileExists(PREDICT_SCRIPT),
    fileExists(CHECKPOINT_PATH),
  ])
  if (!hasPython || !hasScript || !hasCheckpoint) return null

  const tmpFile = path.join(os.tmpdir(), `shetimitra-leaf-${Date.now()}-${Math.random().toString(16).slice(2)}.jpg`)
  try {
    await fs.writeFile(tmpFile, imageBuffer)
    const { stdout } = await execFileAsync(ML_PYTHON_EXECUTABLE, [
      PREDICT_SCRIPT,
      tmpFile,
      '--checkpoint',
      CHECKPOINT_PATH,
      '--uncertain-threshold',
      String(config.DISEASE_CONFIDENCE_THRESHOLD_PCT),
    ], {
      timeout: LOCAL_MODEL_TIMEOUT_MS,
    })
    const raw = JSON.parse(stdout)
    const topClass = raw.diseaseName
    const info = TOMATO_ADVISORY_MAP[topClass] || {}
    const confidence = Math.round(raw.confidence || 0)
    const confidenceThreshold = config.DISEASE_CONFIDENCE_THRESHOLD_PCT
    const isUncertain = raw.status === 'uncertain' || confidence < confidenceThreshold
    const isUnsupported = !isUncertain && raw.status !== 'healthy'
      && (!info.diseaseName || info.specificDisease === false)
    const unsupportedCopy = UNSUPPORTED_CLASS_COPY[language] || UNSUPPORTED_CLASS_COPY.en

    return {
      available: true,
      result: {
        diseaseName: isUncertain
          ? 'Uncertain Tomato Leaf Sample'
          : info.diseaseName || formatPredictionName(topClass),
        scientificName: isUncertain || isUnsupported ? '' : info.scientificName || 'Solanum lycopersicum',
        confidence,
        confidenceThreshold,
        status: isUncertain ? 'uncertain' : isUnsupported ? 'unsupported' : raw.status === 'healthy' ? 'healthy' : 'high',
        modelSource: 'mobilenet-v3',
        predictions: isUncertain || isUnsupported ? [] : (raw.predictions || []).map((p) => ({
          name: formatPredictionName(p.name),
          score: Math.round(p.score || 0),
        })),
        symptoms: isUncertain
          ? 'The leaf photo was not clear enough to confirm a specific disease.'
          : isUnsupported ? unsupportedCopy.symptoms : info.symptoms || '',
        culturalControl: isUncertain
          ? 'Take a closer, clearer photo in bright daylight without glare or shadows.'
          : isUnsupported ? unsupportedCopy.care : info.culturalControl || '',
        chemicalPrecautions: '',
        proTip: isUncertain
          ? 'Keep the affected leaf centered and consult your local Krishi Vigyan Kendra if needed.'
          : isUnsupported ? unsupportedCopy.tip : info.proTip || '',
      },
    }
  } catch (err) {
    console.warn('[Inference] Local Tomato MobileNetV3 call failed:', err.stderr?.trim() || err.message)
    return null
  } finally {
    await fs.unlink(tmpFile).catch(() => {})
  }
}

async function runLocalCropModel(imageBuffer, crop, language) {
  if (process.env.NODE_ENV === 'test') return null

  const scriptPath = crop === 'potato'
    ? POTATO_PREDICT_SCRIPT
    : crop === 'cotton' ? COTTON_PREDICT_SCRIPT : null
  const checkpointPath = crop === 'potato'
    ? POTATO_CHECKPOINT_PATH
    : crop === 'cotton' ? COTTON_CHECKPOINT_PATH : null
  const advisoryMap = crop === 'potato'
    ? POTATO_ADVISORY_MAP
    : crop === 'cotton' ? COTTON_ADVISORY_MAP : null
  if (!scriptPath || !checkpointPath || !advisoryMap) return null

  const [hasPython, hasScript, hasCheckpoint] = await Promise.all([
    fileExists(ML_PYTHON_EXECUTABLE),
    fileExists(scriptPath),
    fileExists(checkpointPath),
  ])
  if (!hasPython || !hasScript || !hasCheckpoint) return null

  const tmpFile = path.join(os.tmpdir(), `shetimitra-leaf-${Date.now()}-${Math.random().toString(16).slice(2)}.jpg`)
  try {
    await fs.writeFile(tmpFile, imageBuffer)
    const { stdout } = await execFileAsync(ML_PYTHON_EXECUTABLE, [
      scriptPath,
      tmpFile,
      '--crop',
      crop,
      '--checkpoint',
      checkpointPath,
      '--uncertain-threshold',
      String(config.DISEASE_CONFIDENCE_THRESHOLD_PCT),
    ], { timeout: LOCAL_MODEL_TIMEOUT_MS })
    const raw = JSON.parse(stdout)
    const info = advisoryMap[raw.diseaseName] || {}
    const confidence = Math.round(raw.confidence || 0)
    const confidenceThreshold = config.DISEASE_CONFIDENCE_THRESHOLD_PCT
    const isUncertain = raw.status === 'uncertain' || confidence < confidenceThreshold
    const isUnsupported = !isUncertain && raw.status !== 'healthy'
      && (!info.diseaseName || info.specificDisease === false)
    const unsupportedCopy = UNSUPPORTED_CLASS_COPY[language] || UNSUPPORTED_CLASS_COPY.en

    return {
      available: true,
      result: {
        diseaseName: isUncertain
          ? `Uncertain ${crop[0].toUpperCase()}${crop.slice(1)} Leaf Sample`
          : info.diseaseName || raw.diseaseName.replace(/___/g, ' - ').replace(/_/g, ' '),
        scientificName: isUncertain || isUnsupported ? '' : info.scientificName || '',
        confidence,
        confidenceThreshold,
        status: isUncertain ? 'uncertain' : isUnsupported ? 'unsupported' : raw.status === 'healthy' ? 'healthy' : 'high',
        modelSource: 'mobilenet-v3',
        predictions: isUncertain || isUnsupported ? [] : (raw.predictions || []).map((prediction) => ({
          name: advisoryMap[prediction.name]?.diseaseName
            || prediction.name.replace(/___/g, ' - ').replace(/_/g, ' '),
          score: Math.round(prediction.score || 0),
        })),
        symptoms: isUncertain
          ? `The ${crop} leaf photo was not clear enough to confirm a specific disease.`
          : isUnsupported ? unsupportedCopy.symptoms : info.symptoms || '',
        culturalControl: isUncertain
          ? 'Take a closer, clearer photo in bright daylight without glare or shadows.'
          : isUnsupported ? unsupportedCopy.care : info.culturalControl || '',
        chemicalPrecautions: '',
        proTip: isUncertain
          ? 'Keep the affected leaf centered and consult your local Krishi Vigyan Kendra if needed.'
          : isUnsupported ? unsupportedCopy.tip : info.proTip || '',
      },
    }
  } catch (err) {
    console.warn(`[Inference] Local ${crop} MobileNetV3 call failed:`, err.stderr?.trim() || err.message)
    return null
  } finally {
    await fs.unlink(tmpFile).catch(() => {})
  }
}

const UNCERTAIN_COPY = {
  en: {
    diseaseName: 'Uncertain scan result',
    symptoms: 'The image could not be classified reliably, so no specific disease is identified.',
    care: 'Take a clear close-up photo in daylight and ask a local agricultural adviser to verify the result.',
    tip: 'Do not apply a pesticide based only on this uncertain result.',
  },
  mr: {
    diseaseName: 'तपासणीचा निकाल अनिश्चित',
    symptoms: 'फोटोवरून रोगाची खात्रीशीर ओळख करता आली नाही.',
    care: 'दिवसाच्या उजेडात जवळून स्पष्ट फोटो घ्या आणि स्थानिक कृषी तज्ज्ञांकडून खात्री करा.',
    tip: 'या अनिश्चित निकालावरून कीटकनाशक वापरू नका.',
  },
  hi: {
    diseaseName: 'स्कैन का परिणाम अनिश्चित',
    symptoms: 'फोटो से किसी विशेष रोग की विश्वसनीय पहचान नहीं हो सकी।',
    care: 'दिन की रोशनी में पास से साफ फोटो लें और स्थानीय कृषि विशेषज्ञ से पुष्टि कराएँ।',
    tip: 'इस अनिश्चित परिणाम के आधार पर कीटनाशक न डालें।',
  },
}

function uncertainResult(language, confidence = 0) {
  const copy = UNCERTAIN_COPY[language] || UNCERTAIN_COPY.en
  return {
    diseaseName: copy.diseaseName,
    scientificName: '',
    confidence: Math.max(0, Math.min(100, Math.round(Number(confidence) || 0))),
    confidenceThreshold: config.DISEASE_CONFIDENCE_THRESHOLD_PCT,
    status: 'uncertain',
    modelSource: 'gemini-vision',
    predictions: [],
    symptoms: copy.symptoms,
    culturalControl: copy.care,
    chemicalPrecautions: '',
    proTip: copy.tip,
  }
}

function healthyResult(language, confidence, modelSource = 'gemini-vision') {
  const copy = {
    en: { diseaseName: 'Healthy leaf', symptoms: 'No clear disease symptoms were identified in this image.' },
    mr: { diseaseName: 'निरोगी पान', symptoms: 'या फोटोमध्ये रोगाची ठळक लक्षणे दिसली नाहीत.' },
    hi: { diseaseName: 'स्वस्थ पत्ती', symptoms: 'इस फोटो में रोग के स्पष्ट लक्षण नहीं मिले।' },
  }[language] || { diseaseName: 'Healthy leaf', symptoms: 'No clear disease symptoms were identified in this image.' }

  return {
    ...copy,
    scientificName: '',
    confidence,
    confidenceThreshold: config.DISEASE_CONFIDENCE_THRESHOLD_PCT,
    status: 'healthy',
    modelSource,
    predictions: [],
    culturalControl: '',
    chemicalPrecautions: '',
    proTip: '',
  }
}

function unsupportedCropResult(language) {
  const diseaseName = {
    en: 'Unsupported crop',
    mr: 'समर्थित नसलेले पीक',
    hi: 'असमर्थित फसल',
  }[language] || 'Unsupported crop'
  const copy = {
    en: 'Disease detection is not supported for this crop. Supported crops are tomato, potato, and cotton.',
    mr: 'या पिकासाठी रोग ओळख उपलब्ध नाही. सध्या टोमॅटो, बटाटा आणि कापूस ही पिके समर्थित आहेत.',
    hi: 'इस फसल के लिए रोग पहचान उपलब्ध नहीं है। अभी टमाटर, आलू और कपास समर्थित हैं।',
  }[language] || 'Disease detection is not supported for this crop. Supported crops are tomato, potato, and cotton.'
  return {
    available: true,
    result: {
      diseaseName,
      scientificName: '',
      confidence: 0,
      confidenceThreshold: config.DISEASE_CONFIDENCE_THRESHOLD_PCT,
      status: 'unsupported',
      modelSource: 'unsupported-crop',
      predictions: [],
      symptoms: copy,
      culturalControl: '',
      chemicalPrecautions: '',
      proTip: '',
    },
  }
}

/**
 * Analyse a leaf image.
 * Prefers the local crop model, then Gemini Vision, and reports inference
 * unavailability rather than saving a fabricated uncertain prediction.
 */
export async function analyseLeafImage(
  imageBuffer,
  cropType = 'tomato',
  language = 'en',
  mimeType = 'image/jpeg',
) {
  const normalizedCrop = String(cropType || '').trim().toLowerCase()
  if (!['tomato', 'potato', 'cotton'].includes(normalizedCrop)) {
    return unsupportedCropResult(language)
  }

  if (normalizedCrop === 'tomato') {
    const localResult = await runLocalTomatoModel(imageBuffer, language)
    if (localResult) return localResult
  }
  if (normalizedCrop === 'potato') {
    const localResult = await runLocalCropModel(imageBuffer, 'potato', language)
    if (localResult) return localResult
  }
  if (normalizedCrop === 'cotton') {
    const localResult = await runLocalCropModel(imageBuffer, 'cotton', language)
    if (localResult) return localResult
  }

  if (!config.hasGeminiKey || config.AI_PROVIDER !== 'gemini') {
    return { available: false, reason: 'INFERENCE_UNAVAILABLE' }
  }

  const startedAt = Date.now()
  try {
    const base64Image = imageBuffer.toString('base64')
    const languageNames = { mr: 'Marathi', hi: 'Hindi', en: 'English' }
    const responseLanguage = languageNames[language] ? language : 'en'

    const prompt = `You are an expert agricultural plant pathologist AI. Analyse this ${cropType} leaf image.

Respond ONLY with valid JSON in this exact schema (no markdown, no explanation). Write all user-facing text values in ${languageNames[responseLanguage]}. Keep JSON keys and status values unchanged, and keep scientificName as a Latin/scientific name:
{
  "diseaseName": "string – disease common name",
  "scientificName": "string – Latin binomial",
  "confidence": number 0-100,
  "status": "high" | "uncertain" | "healthy",
  "predictions": [
    { "name": "string", "score": number },
    { "name": "string", "score": number },
    { "name": "string", "score": number }
  ],
  "symptoms": "string – 1-2 sentences",
  "culturalControl": "string – 1-2 sentences",
  "proTip": "string – 1 sentence"
}

Rules:
- If confidence < ${config.DISEASE_CONFIDENCE_THRESHOLD_PCT}, set status to "uncertain"
- If leaf is healthy, set status to "healthy" and translate the diseaseName into the requested response language
- predictions must sum to approximately 100
- Be conservative: agricultural safety is paramount
- Do not recommend pesticide names, doses, chemical products, or guaranteed cures.
- Treat the score as an uncalibrated estimate, not a probability.
- Only identify a disease represented by the supported local guide.`

    const body = {
      contents: [
        {
          parts: [
            { text: prompt },
            { inline_data: { mime_type: mimeType, data: base64Image } },
          ],
        },
      ],
      generationConfig: { temperature: 0.1, maxOutputTokens: 512 },
    }

    const data = await generateGeminiContent(body.contents, body.generationConfig)
    const textContent = data.candidates?.[0]?.content?.parts?.[0]?.text || ''
    const cleaned = textContent.replace(/```json|```/g, '').trim()
    const parsed = JSON.parse(cleaned)
    const confidence = Math.max(0, Math.min(100, Math.round(Number(parsed.confidence) || 0)))

    if (parsed.status === 'healthy' && confidence >= config.DISEASE_CONFIDENCE_THRESHOLD_PCT) {
      return { available: true, result: healthyResult(responseLanguage, confidence) }
    }

    const knowledge = findDiseaseKnowledge(normalizedCrop, parsed.diseaseName, parsed.scientificName)
    if (parsed.status !== 'high' || confidence < config.DISEASE_CONFIDENCE_THRESHOLD_PCT) {
      return { available: true, result: uncertainResult(responseLanguage, confidence) }
    }
    if (!knowledge) {
      const copy = {
        en: {
          diseaseName: 'Unsupported disease label',
          symptoms: 'The result did not match a supported disease guide, so it is not a confirmed diagnosis.',
          care: 'Ask a local agricultural adviser to identify the problem from clear photos of the whole plant and affected area.',
          tip: 'Do not apply a pesticide based only on this unsupported result.',
        },
        mr: {
          diseaseName: 'असमर्थित रोग वर्ग',
          symptoms: 'हा निकाल समर्थित रोग मार्गदर्शकाशी जुळत नाही; हे निश्चित निदान नाही.',
          care: 'संपूर्ण झाडाचा आणि बाधित भागाचा स्पष्ट फोटो घेऊन स्थानिक कृषी तज्ज्ञांकडून ओळख करून घ्या.',
          tip: 'या असमर्थित निकालावरून कीटकनाशक वापरू नका.',
        },
        hi: {
          diseaseName: 'असमर्थित रोग वर्ग',
          symptoms: 'यह परिणाम किसी समर्थित रोग गाइड से मेल नहीं खाता; यह पक्का निदान नहीं है।',
          care: 'पूरे पौधे और प्रभावित हिस्से की साफ फोटो लेकर स्थानीय कृषि सलाहकार से पहचान करवाएँ।',
          tip: 'इस असमर्थित परिणाम के आधार पर कीटनाशक न डालें।',
        },
      }[responseLanguage]
      return {
        available: true,
        result: {
          diseaseName: copy.diseaseName,
          scientificName: '',
          confidenceThreshold: config.DISEASE_CONFIDENCE_THRESHOLD_PCT,
          confidence,
          status: 'unsupported',
          modelSource: 'gemini-vision',
          predictions: [],
          symptoms: copy.symptoms,
          culturalControl: copy.care,
          chemicalPrecautions: '',
          proTip: copy.tip,
        },
      }
    }

    const localized = (section) => section?.[responseLanguage] || section?.en || ''
    return {
      available: true,
      result: {
        diseaseName: knowledge.title[responseLanguage] || knowledge.title.en,
        scientificName: knowledge.scientificName || '',
        confidence,
        confidenceThreshold: config.DISEASE_CONFIDENCE_THRESHOLD_PCT,
        status: 'high',
        modelSource: 'gemini-vision',
        predictions: [{ name: knowledge.title[responseLanguage] || knowledge.title.en, score: confidence }],
        symptoms: localized(knowledge.sections.symptoms),
        culturalControl: localized(knowledge.sections.prevention),
        chemicalPrecautions: '',
        proTip: '',
      },
    }
  } catch (err) {
    if (!(err instanceof GeminiRequestError)) {
      const errorType = err instanceof SyntaxError ? 'invalid_model_response' : 'processing'
      console.error(`[Inference] error_type=${errorType} status=200 elapsed_ms=${Date.now() - startedAt}`)
    }
    return { available: false, reason: 'INFERENCE_UNAVAILABLE' }
  }
}
