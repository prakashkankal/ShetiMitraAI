import { spawn } from 'node:child_process'
import { ApiError } from '../utils/ApiError.js'
import { config } from '../config/env.js'

const VALIDATION_TIMEOUT_MS = 10000
const MIME_TYPES = {
  JPEG: 'image/jpeg',
  PNG: 'image/png',
  WEBP: 'image/webp',
}
const VALIDATION_PROGRAM = `
import io
import sys
import warnings
from PIL import Image

try:
    payload = sys.stdin.buffer.read()
    Image.MAX_IMAGE_PIXELS = 25000000
    warnings.simplefilter("error", Image.DecompressionBombWarning)
    with Image.open(io.BytesIO(payload)) as image:
        image.verify()
        image_format = image.format
        width, height = image.size
    with Image.open(io.BytesIO(payload)) as image:
        if width < 1 or height < 1 or width * height > Image.MAX_IMAGE_PIXELS:
            raise ValueError("image dimensions exceed limit")
        image.load()
    if image_format not in ("JPEG", "PNG", "WEBP"):
        raise ValueError("unsupported image format")
    print(image_format)
except Exception as error:
    print(type(error).__name__, file=sys.stderr)
    raise SystemExit(2)
`

export function validateImageContent(buffer, declaredMimeType) {
  return new Promise((resolve, reject) => {
    const child = spawn(config.ML_PYTHON_EXECUTABLE, ['-c', VALIDATION_PROGRAM], {
      windowsHide: true,
      stdio: ['pipe', 'pipe', 'pipe'],
    })
    let stdout = ''
    let stderr = ''
    let timedOut = false

    const timeout = setTimeout(() => {
      timedOut = true
      child.kill()
    }, VALIDATION_TIMEOUT_MS)

    child.stdout.setEncoding('utf8')
    child.stderr.setEncoding('utf8')
    child.stdout.on('data', (chunk) => { stdout += chunk })
    child.stderr.on('data', (chunk) => { stderr += chunk })
    child.on('error', () => {
      clearTimeout(timeout)
      reject(new ApiError(503, 'Image validation is unavailable. Check the configured Python environment.', 'IMAGE_VALIDATION_UNAVAILABLE'))
    })
    child.on('close', (code) => {
      clearTimeout(timeout)
      if (timedOut) {
        reject(new ApiError(503, 'Image validation took too long. Please try another photo.', 'IMAGE_VALIDATION_TIMEOUT'))
        return
      }
      if (code === 2) {
        reject(new ApiError(400, 'The uploaded file is not a readable JPEG, PNG, or WebP image.', 'INVALID_IMAGE'))
        return
      }
      if (code !== 0) {
        console.error(`[ImageValidation] validator_exit=${code} error_type=${stderr.trim() || 'unknown'}`)
        reject(new ApiError(503, 'Image validation failed. Please try again.', 'IMAGE_VALIDATION_FAILED'))
        return
      }

      const actualMimeType = MIME_TYPES[stdout.trim()]
      if (!actualMimeType || actualMimeType !== declaredMimeType) {
        reject(new ApiError(415, 'The file contents do not match the declared image type.', 'IMAGE_TYPE_MISMATCH'))
        return
      }
      resolve(actualMimeType)
    })

    child.stdin.on('error', () => {})
    child.stdin.end(buffer)
  })
}
