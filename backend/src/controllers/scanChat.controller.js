import mongoose from 'mongoose'
import { z } from 'zod'
import { Detection } from '../models/Detection.model.js'
import { DetectionChat } from '../models/DetectionChat.model.js'
import { ApiError } from '../utils/ApiError.js'
import { ApiResponse } from '../utils/ApiResponse.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { answerScanQuestion } from '../services/scanChat.service.js'

const chatRequestSchema = z.object({
  question: z.string().trim().min(1).max(500),
  language: z.enum(['mr', 'hi', 'en']).optional().default('en'),
})

async function findOwnedScan(scanId, userId) {
  if (!/^[\da-f]{24}$/i.test(scanId)) {
    throw new ApiError(400, 'A valid scanId is required', 'INVALID_SCAN_ID')
  }
  if (mongoose.connection.readyState !== 1) {
    throw new ApiError(503, 'Scan chat storage is unavailable. Please try again later.', 'CHAT_STORAGE_UNAVAILABLE')
  }

  const scan = await Detection.findById(scanId).lean()
  if (!scan || scan.isDeleted) throw new ApiError(404, 'Scan not found', 'SCAN_NOT_FOUND')
  if (!scan.userId || scan.userId.toString() !== userId.toString()) {
    throw new ApiError(403, 'You do not have access to this scan', 'SCAN_ACCESS_DENIED')
  }
  return scan
}

export const getDetectionChat = asyncHandler(async (req, res) => {
  const scan = await findOwnedScan(req.params.scanId, req.user._id)
  const conversation = await DetectionChat.findOne({
    scanId: scan._id,
    userId: req.user._id,
  }).lean()

  return res.json(new ApiResponse(200, 'Scan conversation retrieved', {
    scanId: scan._id.toString(),
    messages: conversation?.messages || [],
  }))
})

export const postDetectionChat = asyncHandler(async (req, res) => {
  const scan = await findOwnedScan(req.params.scanId, req.user._id)
  const parsed = chatRequestSchema.safeParse(req.body || {})
  if (!parsed.success) {
    throw new ApiError(400, parsed.error.issues[0].message, 'VALIDATION_ERROR')
  }

  const previous = await DetectionChat.findOne({
    scanId: scan._id,
    userId: req.user._id,
  }).lean()
  const history = previous?.messages || []
  const { reply, source } = await answerScanQuestion(scan, history, parsed.data.question, parsed.data.language)
  const newMessages = [
    { sender: 'user', text: parsed.data.question },
    { sender: 'assistant', text: reply },
  ]
  const conversation = await DetectionChat.findOneAndUpdate(
    { scanId: scan._id, userId: req.user._id },
    { $push: { messages: { $each: newMessages, $slice: -40 } } },
    { new: true, upsert: true, setDefaultsOnInsert: true, runValidators: true },
  ).lean()

  return res.json(new ApiResponse(200, 'Scan answer generated', {
    scanId: scan._id.toString(),
    reply,
    source,
    messages: conversation.messages,
  }))
})

export const postDetectionChatWithoutScan = asyncHandler(async (req, res) => {
  const parsed = chatRequestSchema.safeParse(req.body || {})
  if (!parsed.success) {
    throw new ApiError(400, parsed.error.issues[0].message, 'VALIDATION_ERROR')
  }

  const { reply, source } = await answerScanQuestion(null, [], parsed.data.question, parsed.data.language)
  return res.json(new ApiResponse(200, 'Disease clarification requested', {
    scanId: null,
    reply,
    source,
    messages: [],
  }))
})
