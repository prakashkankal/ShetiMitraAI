import { execFile } from 'node:child_process'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'
import { config } from '../config/env.js'
import { TOMATO_ADVISORY_MAP, formatPredictionName } from './tomatoAdvisoryMap.js'
import { POTATO_ADVISORY_MAP } from './potatoAdvisoryMap.js'
import { COTTON_ADVISORY_MAP } from './cottonAdvisoryMap.js'

const execFileAsync = promisify(execFile)
const __dirname = path.dirname(fileURLToPath(import.meta.url))
const REPO_ROOT = path.resolve(__dirname, '../../..')
const VENV_PYTHON = path.join(REPO_ROOT, 'ml-model', '.venv', 'Scripts', 'python.exe')
const PREDICT_SCRIPT = path.join(REPO_ROOT, 'ml-model', 'predict_tomato.py')
const CHECKPOINT_PATH = path.join(REPO_ROOT, 'ml-model', 'artifacts', 'tomato_mobilenetv3_best.pth')
const POTATO_PREDICT_SCRIPT = path.join(REPO_ROOT, 'ml-model', 'predict_crop.py')
const POTATO_CHECKPOINT_PATH = path.join(REPO_ROOT, 'ml-model', 'artifacts', 'potato_mobilenetv3_best.pth')
const COTTON_PREDICT_SCRIPT = path.join(REPO_ROOT, 'ml-model', 'predict_crop.py')
const COTTON_CHECKPOINT_PATH = path.join(REPO_ROOT, 'ml-model', 'artifacts', 'cotton_mobilenetv3_best.pth')

async function fileExists(filePath) {
  try {
    await fs.access(filePath)
    return true
  } catch {
    return false
  }
}

async function runLocalTomatoModel(imageBuffer) {
  if (process.env.NODE_ENV === 'test') return null

  const [hasPython, hasScript, hasCheckpoint] = await Promise.all([
    fileExists(VENV_PYTHON),
    fileExists(PREDICT_SCRIPT),
    fileExists(CHECKPOINT_PATH),
  ])
  if (!hasPython || !hasScript || !hasCheckpoint) return null

  const tmpFile = path.join(os.tmpdir(), `shetimitra-leaf-${Date.now()}-${Math.random().toString(16).slice(2)}.jpg`)
  try {
    await fs.writeFile(tmpFile, imageBuffer)
    const { stdout } = await execFileAsync(VENV_PYTHON, [PREDICT_SCRIPT, tmpFile, '--checkpoint', CHECKPOINT_PATH], {
      timeout: 30000,
    })
    const raw = JSON.parse(stdout)
    const topClass = raw.diseaseName
    const info = TOMATO_ADVISORY_MAP[topClass] || {}
    const isUncertain = raw.status === 'uncertain'

    return {
      available: true,
      result: {
        diseaseName: isUncertain ? 'Uncertain Tomato Leaf Sample' : info.diseaseName || formatPredictionName(topClass),
        scientificName: isUncertain ? 'Low model confidence' : info.scientificName || 'Solanum lycopersicum',
        confidence: Math.round(raw.confidence || 0),
        status: raw.status,
        predictions: (raw.predictions || []).map((p) => ({
          name: formatPredictionName(p.name),
          score: Math.round(p.score || 0),
        })),
        symptoms: isUncertain
          ? 'The leaf photo was not clear enough to confirm a specific disease.'
          : info.symptoms || '',
        culturalControl: isUncertain
          ? 'Take a closer, clearer photo in bright daylight without glare or shadows.'
          : info.culturalControl || '',
        chemicalPrecautions: isUncertain ? '' : info.chemicalPrecautions || '',
        proTip: isUncertain
          ? 'Keep the affected leaf centered and consult your local Krishi Vigyan Kendra if needed.'
          : info.proTip || '',
      },
    }
  } catch (err) {
    console.warn('[Inference] Local Tomato MobileNetV3 call failed:', err.message)
    return null
  } finally {
    await fs.unlink(tmpFile).catch(() => {})
  }
}

async function runLocalCropModel(imageBuffer, crop) {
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
    fileExists(VENV_PYTHON),
    fileExists(scriptPath),
    fileExists(checkpointPath),
  ])
  if (!hasPython || !hasScript || !hasCheckpoint) return null

  const tmpFile = path.join(os.tmpdir(), `shetimitra-leaf-${Date.now()}-${Math.random().toString(16).slice(2)}.jpg`)
  try {
    await fs.writeFile(tmpFile, imageBuffer)
    const { stdout } = await execFileAsync(VENV_PYTHON, [
      scriptPath,
      tmpFile,
      '--crop',
      crop,
      '--checkpoint',
      checkpointPath,
    ], { timeout: 30000 })
    const raw = JSON.parse(stdout)
    const info = advisoryMap[raw.diseaseName] || {}
    const isUncertain = raw.status === 'uncertain'
    return {
      available: true,
      result: {
        diseaseName: isUncertain
          ? `Uncertain ${crop[0].toUpperCase()}${crop.slice(1)} Leaf Sample`
          : info.diseaseName || raw.diseaseName.replace(/___/g, ' - ').replace(/_/g, ' '),
        scientificName: isUncertain ? 'Low model confidence' : info.scientificName || '',
        confidence: Math.round(raw.confidence || 0),
        status: raw.status,
        predictions: (raw.predictions || []).map((prediction) => ({
          name: advisoryMap[prediction.name]?.diseaseName
            || prediction.name.replace(/___/g, ' - ').replace(/_/g, ' '),
          score: Math.round(prediction.score || 0),
        })),
        symptoms: isUncertain
          ? `The ${crop} leaf photo was not clear enough to confirm a specific disease.`
          : info.symptoms || '',
        culturalControl: isUncertain
          ? 'Take a closer, clearer photo in bright daylight without glare or shadows.'
          : info.culturalControl || '',
        chemicalPrecautions: isUncertain ? '' : info.chemicalPrecautions || '',
        proTip: isUncertain
          ? 'Keep the affected leaf centered and consult your local Krishi Vigyan Kendra if needed.'
          : info.proTip || '',
      },
    }
  } catch (err) {
    console.warn(`[Inference] Local ${crop} MobileNetV3 call failed:`, err.message)
    return null
  } finally {
    await fs.unlink(tmpFile).catch(() => {})
  }
}

/**
 * Analyse a leaf image.
 * Prefers local PyTorch MobileNetV3-Large model for Tomato when trained checkpoint exists,
 * and falls back to Gemini Vision API if configured.
 */
export async function analyseLeafImage(imageBuffer, cropType = 'tomato') {
  const normalizedCrop = cropType.toLowerCase()
  if (normalizedCrop === 'tomato') {
    const localResult = await runLocalTomatoModel(imageBuffer)
    if (localResult) return localResult
  }
  if (normalizedCrop === 'potato') {
    const localResult = await runLocalCropModel(imageBuffer, 'potato')
    if (localResult) return localResult
  }
  if (normalizedCrop === 'cotton') {
    const localResult = await runLocalCropModel(imageBuffer, 'cotton')
    if (localResult) return localResult
  }

  if (!config.hasAiKey) {
    return { available: false, reason: 'AI_KEY_NOT_CONFIGURED' }
  }

  try {
    const { default: fetch } = await import('node-fetch')
    const base64Image = imageBuffer.toString('base64')
    const mimeType = 'image/jpeg'

    const prompt = `You are an expert agricultural plant pathologist AI. Analyse this ${cropType} leaf image.

Respond ONLY with valid JSON in this exact schema (no markdown, no explanation):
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
  "chemicalPrecautions": "string – 1-2 sentences",
  "proTip": "string – 1 sentence"
}

Rules:
- If confidence < 65, set status to "uncertain" and do NOT provide chemical advice
- If leaf is healthy, set status to "healthy" and diseaseName to "Healthy Crop Foliage"
- predictions must sum to approximately 100
- Be conservative: agricultural safety is paramount`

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

    const url = `https://generativelanguage.googleapis.com/v1beta/models/${config.AI_MODEL}:generateContent?key=${config.AI_API_KEY}`
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })

    if (!res.ok) {
      const errText = await res.text()
      throw new Error(`Gemini API error ${res.status}: ${errText}`)
    }

    const data = await res.json()
    const textContent = data.candidates?.[0]?.content?.parts?.[0]?.text || ''
    const cleaned = textContent.replace(/```json|```/g, '').trim()
    const parsed = JSON.parse(cleaned)

    return { available: true, result: parsed }
  } catch (err) {
    console.error('[Inference] Gemini call failed:', err.message)
    return { available: false, reason: 'AI_INFERENCE_FAILED', error: err.message }
  }
}
