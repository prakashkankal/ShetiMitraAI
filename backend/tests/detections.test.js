import mongoose from 'mongoose'
import request from 'supertest'
import { jest } from '@jest/globals'
<<<<<<< HEAD

process.env.GEMINI_API_KEY = ''
process.env.AI_API_KEY = ''
process.env.AI_PROVIDER = 'offline'
process.env.CLOUDINARY_CLOUD_NAME = ''
process.env.CLOUDINARY_API_KEY = ''
process.env.CLOUDINARY_API_SECRET = ''

const PNG_BYTES = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAQAAAAECAIAAAAmkwkpAAAAE0lEQVR4nGM0qnBjgAEmOAsvBwAv0AD4U3Py/AAAAABJRU5ErkJggg==',
  'base64',
)
const PREDICTION = {
  diseaseName: 'Tomato Early Blight',
  scientificName: 'Alternaria solani',
  confidence: 91,
  confidenceThreshold: 65,
  status: 'high',
  modelSource: 'mobilenet-v3',
  predictions: [{ name: 'Tomato Early Blight', score: 91 }],
  symptoms: 'Dark leaf spots.',
  culturalControl: 'Remove affected leaves and keep foliage dry.',
  chemicalPrecautions: '',
  proTip: 'Verify the result locally.',
}

jest.unstable_mockModule('../src/services/inference.service.js', () => ({
  analyseLeafImage: jest.fn(async () => ({ available: true, result: PREDICTION })),
}))

const { default: app } = await import('../src/app.js')
const { Detection } = await import('../src/models/Detection.model.js')
const { analyseLeafImage } = await import('../src/services/inference.service.js')
=======
import jwt from 'jsonwebtoken'
import app from '../src/app.js'
import { Detection } from '../src/models/Detection.model.js'
import { User } from '../src/models/User.model.js'
import { config } from '../src/config/env.js'
>>>>>>> e7620477239711e387d490be25678c75ab07edba

describe('Detections API', () => {
  afterEach(() => {
    jest.restoreAllMocks()
    analyseLeafImage.mockReset()
    analyseLeafImage.mockResolvedValue({ available: true, result: PREDICTION })
    mongoose.connection.readyState = 0
  })

  describe('POST /api/v1/detections', () => {
    it('should reject requests without cropType', async () => {
      const res = await request(app)
        .post('/api/v1/detections')
        .attach('image', PNG_BYTES, 'leaf.png')
      expect(res.status).toBe(400)
      expect(res.body.success).toBe(false)
    })

    it('should reject requests without image', async () => {
      const res = await request(app)
        .post('/api/v1/detections')
        .field('cropType', 'tomato')
      expect(res.status).toBe(400)
      expect(res.body.success).toBe(false)
    })

    it('does not save or report a diagnosis when all inference providers are unavailable', async () => {
      analyseLeafImage.mockResolvedValueOnce({ available: false, reason: 'INFERENCE_UNAVAILABLE' })
      const res = await request(app)
        .post('/api/v1/detections')
        .field('cropType', 'tomato')
        .attach('image', PNG_BYTES, 'leaf.png')

      expect(res.status).toBe(503)
      expect(res.body.success).toBe(false)
      expect(res.body.data.available).toBe(false)
      expect(res.body.data.scanId).toBeUndefined()
    })

    it('rejects corrupt image bytes', async () => {
      const res = await request(app)
        .post('/api/v1/detections')
        .field('cropType', 'tomato')
        .attach('image', Buffer.from('not an image'), 'leaf.png')

      expect(res.status).toBe(400)
      expect(res.body.code).toBe('INVALID_IMAGE')
      expect(analyseLeafImage).not.toHaveBeenCalled()
    })

    it('rejects image bytes that do not match the declared MIME type', async () => {
      const res = await request(app)
        .post('/api/v1/detections')
        .field('cropType', 'tomato')
        .attach('image', PNG_BYTES, 'leaf.jpg')

      expect(res.status).toBe(415)
      expect(res.body.code).toBe('IMAGE_TYPE_MISMATCH')
      expect(analyseLeafImage).not.toHaveBeenCalled()
    })

    it('rejects images above the upload limit', async () => {
      const res = await request(app)
        .post('/api/v1/detections')
        .field('cropType', 'tomato')
        .attach('image', Buffer.alloc(5 * 1024 * 1024 + 1), 'leaf.png')

      expect(res.status).toBe(413)
      expect(res.body.code).toBe('FILE_TOO_LARGE')
    }, 15000)

    it('persists the prediction and returns its scanId when MongoDB is connected', async () => {
      mongoose.connection.readyState = 1
      const id = new mongoose.Types.ObjectId()
      const create = jest.spyOn(Detection, 'create').mockImplementation(async (payload) => ({
        ...payload,
        _id: id,
        toObject() {
          return { ...payload, _id: id }
        },
      }))

      const res = await request(app)
        .post('/api/v1/detections')
        .field('cropType', 'tomato')
        .attach('image', PNG_BYTES, 'leaf.png')

      expect(res.status).toBe(201)
      expect(res.body.data.scanId).toBe(id.toString())
      expect(res.body.data.persisted).toBe(true)
      expect(res.body.data.chatAvailable).toBe(false)
      expect(res.body.data.confidenceThreshold).toBe(65)
      expect(res.body.data.modelSource).toBe('mobilenet-v3')
      expect(create).toHaveBeenCalledWith(expect.objectContaining({
        cropType: 'tomato',
        status: 'high',
      }))
    }, 15000)

  })

  describe('GET /api/v1/detections', () => {
    it('should return demo detections when unauthenticated', async () => {
      const mockDetections = [
        {
          _id: '507f1f77bcf86cd799439001',
          cropType: 'Tomato',
          diseaseName: 'Tomato Early Blight',
          confidence: 94,
          status: 'high',
          chemicalPrecautions: 'Mancozeb 2.5 g/L',
          isDemo: true,
        },
      ]

      jest.spyOn(Detection, 'find').mockReturnValue({
        sort: () => ({
          skip: () => ({
            limit: () => ({
              lean: async () => mockDetections,
            }),
          }),
        }),
      })
      jest.spyOn(Detection, 'countDocuments').mockResolvedValue(1)

      const res = await request(app).get('/api/v1/detections')
      expect(res.status).toBe(200)
      expect(res.body.success).toBe(true)
      expect(res.body.data.items.length).toBe(1)
      expect(res.body.data.items[0].chemicalPrecautions).toBe('')
      expect(JSON.stringify(res.body.data)).not.toContain('Mancozeb')
    })

    it('should retrieve detections for the authenticated user ID', async () => {
      const userId = '507f1f77bcf86cd799439001'
      const token = jwt.sign({ id: userId }, config.JWT_SECRET)
      jest.spyOn(User, 'findById').mockReturnValue({
        select: jest.fn().mockResolvedValue({ _id: userId }),
      })
      const findSpy = jest.spyOn(Detection, 'find').mockReturnValue({
        sort: () => ({
          skip: () => ({
            limit: () => ({
              lean: async () => [],
            }),
          }),
        }),
      })
      jest.spyOn(Detection, 'countDocuments').mockResolvedValue(0)

      const res = await request(app)
        .get('/api/v1/detections')
        .set('Cookie', `token=${token}`)

      expect(res.status).toBe(200)
      expect(findSpy).toHaveBeenCalledWith({
        userId,
        isDeleted: false,
      })
    })
  })

  describe('GET /api/v1/detections/samples', () => {
    it('should return sample leaves for scanner', async () => {
      const mockSamples = [
        {
          _id: '507f1f77bcf86cd799439001',
          cropType: 'Tomato',
          sampleKey: 'sampleEarlyBlight',
          diseaseName: 'Tomato Early Blight',
          chemicalPrecautions: 'Mancozeb 2.5 g/L',
          isDemo: true,
        },
      ]

      jest.spyOn(Detection, 'find').mockReturnValue({
        sort: () => ({
          lean: async () => mockSamples,
        }),
      })

      const res = await request(app).get('/api/v1/detections/samples')
      expect(res.status).toBe(200)
      expect(res.body.success).toBe(true)
      expect(Array.isArray(res.body.data)).toBe(true)
      expect(res.body.data[0].chemicalPrecautions).toBe('')
      expect(JSON.stringify(res.body.data)).not.toContain('Mancozeb')
    })
  })

  describe('DELETE /api/v1/detections/:id', () => {
    it('should require authentication', async () => {
      const res = await request(app).delete('/api/v1/detections/123')
      expect(res.status).toBe(401)
      expect(res.body.success).toBe(false)
    })
  })
})
