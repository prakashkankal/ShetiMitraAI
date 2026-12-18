import { config } from '../config/env.js'

const RETRYABLE_STATUSES = new Set([429, 503])
const DEFAULT_RETRY_DELAY_MS = 500

export class GeminiRequestError extends Error {
  constructor(type, status = null, elapsedMs = 0) {
    super(type === 'http' ? `Gemini returned HTTP ${status}` : `Gemini request ${type}`)
    this.name = 'GeminiRequestError'
    this.type = type
    this.status = status
    this.elapsedMs = elapsedMs
  }
}

function retryAfterMs(value, now) {
  if (!value) return null
  const seconds = Number(value)
  if (Number.isFinite(seconds) && seconds >= 0) return Math.ceil(seconds * 1000)
  const date = Date.parse(value)
  return Number.isFinite(date) ? Math.max(0, date - now) : null
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function asGeminiError(error, elapsedMs) {
  if (error instanceof GeminiRequestError) {
    error.elapsedMs = elapsedMs
    return error
  }
  return new GeminiRequestError('network', null, elapsedMs)
}

export async function generateGeminiContent(
  contents,
  generationConfig = {},
  { timeoutMs = config.GEMINI_REQUEST_TIMEOUT_MS } = {},
) {
  const startedAt = Date.now()
  let attempt = 0

  try {
    if (!config.hasGeminiKey || config.AI_PROVIDER !== 'gemini') {
      throw new GeminiRequestError('not configured')
    }

    const deadline = startedAt + timeoutMs
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(config.GEMINI_MODEL)}:generateContent`

    while (attempt < 2) {
      const remainingMs = deadline - Date.now()
      if (remainingMs <= 0) throw new GeminiRequestError('timeout')

      attempt += 1
      const controller = new AbortController()
      let timedOut = false
      const timeoutId = setTimeout(() => {
        timedOut = true
        controller.abort()
      }, remainingMs)

      try {
        const response = await fetch(url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': config.GEMINI_API_KEY,
          },
          body: JSON.stringify({ contents, generationConfig }),
          signal: controller.signal,
        })

        if (response.ok) {
          try {
            return await response.json()
          } catch {
            throw new GeminiRequestError('invalid response', response.status)
          }
        }

        if (attempt === 1 && RETRYABLE_STATUSES.has(response.status)) {
          const retryDelay = retryAfterMs(response.headers.get('retry-after'), Date.now())
            ?? DEFAULT_RETRY_DELAY_MS
          if (retryDelay < deadline - Date.now()) {
            await delay(retryDelay)
            continue
          }
        }

        throw new GeminiRequestError('http', response.status)
      } catch (error) {
        if (error instanceof GeminiRequestError) throw error
        if (timedOut || controller.signal.aborted) {
          throw new GeminiRequestError('timeout')
        }
        const retryDelay = DEFAULT_RETRY_DELAY_MS
        if (attempt === 1 && retryDelay < deadline - Date.now()) {
          await delay(retryDelay)
          continue
        }
        throw new GeminiRequestError('network')
      } finally {
        clearTimeout(timeoutId)
      }
    }

    throw new GeminiRequestError('timeout')
  } catch (error) {
    const geminiError = asGeminiError(error, Date.now() - startedAt)
    console.error(
      `[Gemini] error_type=${geminiError.type} status=${geminiError.status ?? 'none'} ` +
      `elapsed_ms=${geminiError.elapsedMs} attempts=${attempt}`,
    )
    throw geminiError
  }
}
