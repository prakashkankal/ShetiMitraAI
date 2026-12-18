import { jest } from '@jest/globals'

process.env.GEMINI_API_KEY = 'test-key'
process.env.AI_API_KEY = ''
process.env.GEMINI_MODEL = 'gemini-test-model'
process.env.GEMINI_REQUEST_TIMEOUT_MS = '1000'
process.env.AI_PROVIDER = 'gemini'

const { generateGeminiContent } = await import('../src/services/gemini.service.js')

describe('Gemini REST client', () => {
  afterEach(() => {
    jest.restoreAllMocks()
  })

  it('sends the configured model and backend key and parses a successful response', async () => {
    const result = { candidates: [{ content: { parts: [{ text: 'OK' }] } }] }
    const fetch = jest.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => result,
    })

    await expect(generateGeminiContent([{ parts: [{ text: 'hello' }] }])).resolves.toEqual(result)
    expect(fetch).toHaveBeenCalledTimes(1)
    expect(fetch.mock.calls[0][0]).toContain('/models/gemini-test-model:generateContent')
    expect(fetch.mock.calls[0][1].headers['x-goog-api-key']).toBe('test-key')
  })

  it('retries a transient 503 once and respects Retry-After', async () => {
    jest.spyOn(console, 'error').mockImplementation(() => {})
    const fetch = jest.spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce({
        ok: false,
        status: 503,
        headers: { get: () => '0' },
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ candidates: [{ content: { parts: [{ text: 'ready' }] } }] }),
      })

    await expect(generateGeminiContent([{ parts: [{ text: 'hello' }] }])).resolves.toHaveProperty(
      'candidates.0.content.parts.0.text',
      'ready',
    )
    expect(fetch).toHaveBeenCalledTimes(2)
  })

  it('retries one transient network failure within the deadline', async () => {
    jest.spyOn(console, 'error').mockImplementation(() => {})
    const fetch = jest.spyOn(globalThis, 'fetch')
      .mockRejectedValueOnce(new Error('temporary network failure'))
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ candidates: [{ content: { parts: [{ text: 'ready' }] } }] }),
      })

    await expect(generateGeminiContent([{ parts: [{ text: 'hello' }] }])).resolves.toHaveProperty(
      'candidates.0.content.parts.0.text',
      'ready',
    )
    expect(fetch).toHaveBeenCalledTimes(2)
  })

  it('does not retry invalid credentials or model responses', async () => {
    jest.spyOn(console, 'error').mockImplementation(() => {})
    const fetch = jest.spyOn(globalThis, 'fetch')
    for (const status of [401, 404]) {
      fetch.mockResolvedValueOnce({
        ok: false,
        status,
        headers: { get: () => null },
      })
      await expect(generateGeminiContent([{ parts: [{ text: 'hello' }] }])).rejects.toMatchObject({
        type: 'http',
        status,
      })
    }
    expect(fetch).toHaveBeenCalledTimes(2)
  })

  it('aborts a request at its total request deadline', async () => {
    jest.spyOn(console, 'error').mockImplementation(() => {})
    jest.spyOn(globalThis, 'fetch').mockImplementation((_url, options) => new Promise((_resolve, reject) => {
      options.signal.addEventListener('abort', () => {
        const error = new Error('aborted')
        error.name = 'AbortError'
        reject(error)
      }, { once: true })
    }))

    await expect(
      generateGeminiContent([{ parts: [{ text: 'hello' }] }], {}, { timeoutMs: 15 }),
    ).rejects.toMatchObject({ type: 'timeout', status: null })
  })
})
