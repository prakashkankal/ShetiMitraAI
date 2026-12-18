import jwt from 'jsonwebtoken'
import mongoose from 'mongoose'
import request from 'supertest'
import { jest } from '@jest/globals'

process.env.GEMINI_API_KEY = 'test-key'
process.env.AI_API_KEY = ''
process.env.GEMINI_MODEL = 'gemini-test-model'
process.env.GEMINI_REQUEST_TIMEOUT_MS = '1000'
process.env.AI_PROVIDER = 'gemini'

const { default: app } = await import('../src/app.js')
const { config } = await import('../src/config/env.js')
const { Detection } = await import('../src/models/Detection.model.js')
const { DetectionChat } = await import('../src/models/DetectionChat.model.js')
const { User } = await import('../src/models/User.model.js')

const userId = new mongoose.Types.ObjectId('507f1f77bcf86cd799439001')
const ownerId = userId.toString()
const scanId = '507f1f77bcf86cd799439011'
const user = { _id: userId }

function authHeader() {
  const token = jwt.sign({ id: ownerId }, config.JWT_SECRET)
  return { Authorization: `Bearer ${token}` }
}

function mockUser() {
  jest.spyOn(User, 'findById').mockReturnValue({
    select: async () => user,
  })
}

function mockScan(scanOwner = ownerId, overrides = {}) {
  mongoose.connection.readyState = 1
  mockUser()
  jest.spyOn(Detection, 'findById').mockReturnValue({
    lean: async () => ({
      _id: new mongoose.Types.ObjectId(scanId),
      userId: new mongoose.Types.ObjectId(scanOwner),
      cropType: 'tomato',
      diseaseName: 'Tomato Early Blight',
      scientificName: 'Alternaria solani',
      confidence: 91,
      status: 'high',
      symptoms: 'Dark brown spots with rings.',
      culturalControl: 'Remove affected leaves and water at the soil base.',
      proTip: 'Keep good plant spacing.',
      isDeleted: false,
      ...overrides,
    }),
  })
}

function mockChat(messages = []) {
  jest.spyOn(DetectionChat, 'findOne').mockReturnValue({
    lean: async () => ({ messages }),
  })
  jest.spyOn(DetectionChat, 'findOneAndUpdate').mockImplementation((_filter, update) => ({
    lean: async () => ({
      messages: [...messages, ...update.$push.messages.$each].slice(-40),
    }),
  }))
}

describe('per-scan chat API', () => {
  afterEach(() => {
    jest.restoreAllMocks()
    mongoose.connection.readyState = 0
  })

  it('answers with scan context and persists messages for that scan', async () => {
    mockScan()
    const previousMessages = [
      { sender: 'user', text: 'Where do the spots start?' },
      { sender: 'assistant', text: 'They often start on older lower leaves.' },
    ]
    mockChat(previousMessages)
    jest.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        candidates: [{ content: { parts: [{ text: 'Remove affected lower leaves and keep foliage dry.' }] } }],
      }),
    })

    const response = await request(app)
      .post(`/api/v1/detections/${scanId}/chat`)
      .set(authHeader())
      .send({ question: 'Will the lower leaves recover after pruning?', language: 'en' })

    expect(response.status).toBe(200)
    expect(response.body.data.scanId).toBe(scanId)
    expect(response.body.data.source).toBe('gemini')
    expect(response.body.data.messages).toHaveLength(4)
    expect(response.body.data.reply).toContain('Remove affected')
    const requestBody = JSON.parse(globalThis.fetch.mock.calls[0][1].body)
    expect(requestBody.contents[0].parts[0].text).toContain('Crop: tomato')
    expect(requestBody.contents[0].parts[0].text).toContain('Tomato Early Blight')
    expect(requestBody.contents[0].parts[0].text).toContain('Where do the spots start?')
    expect(requestBody.contents[0].parts[0].text).toContain('Will the lower leaves recover after pruning?')
  })

  it('uses the local knowledge base after a Gemini timeout for supported questions', async () => {
    mockScan()
    mockChat()
    jest.spyOn(console, 'error').mockImplementation(() => {})
    jest.spyOn(globalThis, 'fetch').mockImplementation((_url, options) => new Promise((_resolve, reject) => {
      options.signal.addEventListener('abort', () => {
        const error = new Error('aborted')
        error.name = 'AbortError'
        reject(error)
      }, { once: true })
    }))

    const response = await request(app)
      .post(`/api/v1/detections/${scanId}/chat`)
      .set(authHeader())
      .send({ question: 'What symptoms does it cause?', language: 'en' })

    expect(response.status).toBe(200)
    expect(response.body.data.source).toBe('knowledge-base')
    expect(response.body.data.reply).toContain('concentric ring')
  })

  it('answers general disease details locally before contacting Gemini', async () => {
    mockScan()
    mockChat()
    const fetch = jest.spyOn(globalThis, 'fetch')

    const response = await request(app)
      .post(`/api/v1/detections/${scanId}/chat`)
      .set(authHeader())
      .send({ question: 'Give me details about the disease', language: 'en' })

    expect(response.status).toBe(200)
    expect(response.body.data.source).toBe('knowledge-base')
    expect(response.body.data.reply).toContain('Possible causes:')
    expect(response.body.data.reply).toContain('Basic management:')
    expect(fetch).not.toHaveBeenCalled()
  })

  it('does not guess when a scan is uncertain or outside the verified catalog', async () => {
    const fetch = jest.spyOn(globalThis, 'fetch')
    mockScan(ownerId, {
      status: 'uncertain',
      confidence: 42,
      diseaseName: 'Uncertain scan result',
    })
    mockChat()
    const uncertainResponse = await request(app)
      .post(`/api/v1/detections/${scanId}/chat`)
      .set(authHeader())
      .send({ question: 'What disease is this?', language: 'en' })

    expect(uncertainResponse.status).toBe(200)
    expect(uncertainResponse.body.data.reply).toContain('uncertain')
    expect(uncertainResponse.body.data.source).toBe('knowledge-base')
    expect(fetch).not.toHaveBeenCalled()

    jest.restoreAllMocks()
    mockScan(ownerId, {
      diseaseName: 'Unlisted crop disease',
      scientificName: 'Unlisted pathogen',
    })
    mockChat()
    const unsupportedResponse = await request(app)
      .post(`/api/v1/detections/${scanId}/chat`)
      .set(authHeader())
      .send({ question: 'How do I treat this?', language: 'en' })

    expect(unsupportedResponse.status).toBe(200)
    expect(unsupportedResponse.body.data.reply).toContain('will not guess')
    expect(unsupportedResponse.body.data.source).toBe('knowledge-base')
    expect(fetch).not.toHaveBeenCalled()
  })

  it('rejects malformed scan IDs', async () => {
    mockUser()
    const response = await request(app)
      .post('/api/v1/detections/not-a-scan/chat')
      .set(authHeader())
      .send({ question: 'What are the symptoms?' })

    expect(response.status).toBe(400)
    expect(response.body.code).toBe('INVALID_SCAN_ID')
  })

  it('asks for the disease when chat starts without an active scan', async () => {
    mockUser()
    const response = await request(app)
      .post('/api/v1/detections/chat')
      .set(authHeader())
      .send({ question: 'Give me details about the disease', language: 'en' })

    expect(response.status).toBe(200)
    expect(response.body.data.scanId).toBeNull()
    expect(response.body.data.reply).toContain('Which crop and disease')
  })

  it('rejects a scan owned by another user', async () => {
    mockScan('507f1f77bcf86cd799439099')
    const response = await request(app)
      .post(`/api/v1/detections/${scanId}/chat`)
      .set(authHeader())
      .send({ question: 'What are the symptoms?' })

    expect(response.status).toBe(403)
    expect(response.body.code).toBe('SCAN_ACCESS_DENIED')
  })

  it('returns a clear unavailable error when offline knowledge cannot answer', async () => {
    mockScan()
    mockChat()
    jest.spyOn(console, 'error').mockImplementation(() => {})
    jest.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: false,
      status: 503,
      headers: { get: () => '0' },
    })

    const response = await request(app)
      .post(`/api/v1/detections/${scanId}/chat`)
      .set(authHeader())
      .send({ question: 'What is the current market price of tomato seed?', language: 'en' })

    expect(response.status).toBe(503)
    expect(response.body.code).toBe('GEMINI_UNAVAILABLE')
    expect(response.body.message).toContain('temporarily unavailable')
  })
})
