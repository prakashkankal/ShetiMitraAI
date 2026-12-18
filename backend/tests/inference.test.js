import { jest } from '@jest/globals'

process.env.NODE_ENV = 'test'
process.env.GEMINI_API_KEY = 'test-key'
process.env.AI_API_KEY = ''
process.env.GEMINI_MODEL = 'gemini-test-model'
process.env.GEMINI_REQUEST_TIMEOUT_MS = '1000'
process.env.AI_PROVIDER = 'gemini'

const { analyseLeafImage } = await import('../src/services/inference.service.js')

function mockPrediction(prediction) {
  return jest.spyOn(globalThis, 'fetch').mockResolvedValue({
    ok: true,
    status: 200,
    json: async () => ({
      candidates: [{ content: { parts: [{ text: JSON.stringify(prediction) }] } }],
    }),
  })
}

describe('leaf image inference', () => {
  afterEach(() => {
    jest.restoreAllMocks()
  })

  it('returns a supported prediction with locally grounded advice', async () => {
    mockPrediction({
      diseaseName: 'Tomato Early Blight',
      scientificName: 'Alternaria solani',
      confidence: 91,
      status: 'high',
      predictions: [{ name: 'Tomato Early Blight', score: 91 }],
    })

    const result = await analyseLeafImage(Buffer.from('test-image'), 'tomato', 'en')
    expect(result.available).toBe(true)
    expect(result.result.status).toBe('high')
    expect(result.result.diseaseName).toBe('Tomato Early Blight')
    expect(result.result.confidence).toBe(91)
    expect(result.result.culturalControl).toContain('crop rotation')
    expect(result.result.chemicalPrecautions).toBe('')
  })

  it('marks low-confidence predictions uncertain and unsupported labels explicitly unsupported', async () => {
    mockPrediction({
      diseaseName: 'Unlisted Tomato Disease',
      scientificName: 'Unknown pathogen',
      confidence: 98,
      status: 'high',
    })

    const result = await analyseLeafImage(Buffer.from('test-image'), 'tomato', 'en')
    expect(result.available).toBe(true)
    expect(result.result.status).toBe('unsupported')
    expect(result.result.confidence).toBe(98)
    expect(result.result.predictions).toEqual([])
  })

  it('does not promote a classifier result explicitly marked uncertain', async () => {
    mockPrediction({
      diseaseName: 'Tomato Early Blight',
      scientificName: 'Alternaria solani',
      confidence: 91,
      status: 'uncertain',
    })

    const result = await analyseLeafImage(Buffer.from('test-image'), 'tomato', 'en')
    expect(result.result.status).toBe('uncertain')
    expect(result.result.confidence).toBe(91)
  })

  it('does not call Gemini for a crop without a local model', async () => {
    const fetch = jest.spyOn(globalThis, 'fetch')

    const result = await analyseLeafImage(Buffer.from('test-image'), 'chilli', 'en')

    expect(result.available).toBe(true)
    expect(result.result.status).toBe('unsupported')
    expect(result.result.confidence).toBe(0)
    expect(fetch).not.toHaveBeenCalled()
  })

  it('reports inference unavailable instead of saving an uncertain result when Gemini fails', async () => {
    jest.spyOn(console, 'error').mockImplementation(() => {})
    jest.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('network failure'))

    const result = await analyseLeafImage(Buffer.from('test-image'), 'tomato', 'en')

    expect(result).toEqual({ available: false, reason: 'INFERENCE_UNAVAILABLE' })
  })
})
