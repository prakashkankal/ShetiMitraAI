import { Router } from 'express'
import {
  createDetection,
  listDetections,
  getDetection,
  deleteDetection,
  getSampleDetections,
} from '../controllers/detections.controller.js'
import {
  getDetectionChat,
  postDetectionChat,
  postDetectionChatWithoutScan,
} from '../controllers/scanChat.controller.js'
import { protect, optionalAuth } from '../middleware/auth.middleware.js'
import { upload, validateUploadedImage } from '../middleware/upload.middleware.js'
import { chatLimiter, detectionLimiter } from '../middleware/rateLimiter.js'

const router = Router()

router.get('/samples', getSampleDetections)
router.post('/', detectionLimiter, optionalAuth, upload.single('image'), validateUploadedImage, createDetection)
router.post('/chat', chatLimiter, protect, postDetectionChatWithoutScan)
router.get('/:scanId/chat', protect, getDetectionChat)
router.post('/:scanId/chat', chatLimiter, protect, postDetectionChat)
router.get('/', optionalAuth, listDetections)
router.get('/:id', protect, getDetection)
router.delete('/:id', protect, deleteDetection)

export default router
