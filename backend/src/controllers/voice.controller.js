import { asyncHandler } from '../utils/asyncHandler.js'
import { ApiResponse } from '../utils/ApiResponse.js'
import { ApiError } from '../utils/ApiError.js'
import {
  getAIVoiceAdvisory,
  transcribeVoiceAudio,
  generateSpeechAudio,
  deleteSpeechAudio,
  SUPPORTED_LANGUAGES,
} from '../services/voice.service.js'
import { config } from '../config/env.js'

export const getVoiceHealth = asyncHandler(async (_req, res) => {
  return res.json(
    new ApiResponse(200, 'Voice service healthy', {
      status: 'ok',
      service: 'ShetiMitra Voice Assistant (Node.js/Express)',
      speech_configured: false,
      speech_mode: 'browser',
      ai_configured: config.hasGeminiKey && config.AI_PROVIDER === 'gemini',
      ai_provider: config.AI_PROVIDER,
      ai_model: config.GEMINI_MODEL,
      ai_timeout_ms: config.GEMINI_REQUEST_TIMEOUT_MS,
      supported_languages: SUPPORTED_LANGUAGES,
    })
  )
})

export const chatVoice = asyncHandler(async (req, res) => {
  const { text, language = 'en' } = req.body || {}
  if (!text || typeof text !== 'string' || !text.trim()) {
    throw new ApiError(400, 'Text prompt cannot be empty', 'EMPTY_TEXT')
  }

  const selectedLanguage = SUPPORTED_LANGUAGES[language] ? language : 'en'
  const advisory = await getAIVoiceAdvisory(text, selectedLanguage)

  return res.json(
    new ApiResponse(200, 'Advisory generated', {
      selected_language: selectedLanguage,
      assistant_reply: advisory.reply,
      source: advisory.source,
      status: 'completed',
    })
  )
})

export const processVoice = asyncHandler(async (req, res) => {
  const language = req.body?.language || 'en'
  if (!SUPPORTED_LANGUAGES[language]) {
    throw new ApiError(422, 'Language must be mr, hi, or en', 'INVALID_LANGUAGE')
  }

  if (!req.file) {
    throw new ApiError(400, 'Audio file is required', 'AUDIO_REQUIRED')
  }

  const transcribed = await transcribeVoiceAudio(req.file.buffer, language)
  const advisory = await getAIVoiceAdvisory(transcribed, language)
  const reply = advisory.reply
  const filename = await generateSpeechAudio(reply, language)

  return res.json(
    new ApiResponse(200, 'Voice processed', {
      selected_language: language,
      transcription: transcribed,
      assistant_reply: reply,
      audio_url: `/static/audio/${filename}`,
      status: 'completed',
    })
  )
})

export const removeVoiceAudio = asyncHandler(async (req, res) => {
  const { filename } = req.params
  const deleted = await deleteSpeechAudio(filename)
  if (!deleted) throw new ApiError(404, 'Audio file not found', 'NOT_FOUND')
  return res.json(new ApiResponse(200, 'Audio deleted', { status: 'deleted' }))
})

