import { config } from '../src/config/env.js'
import { generateGeminiContent } from '../src/services/gemini.service.js'

if (!config.hasGeminiKey) {
  console.error('Gemini connectivity test requires GEMINI_API_KEY (or legacy AI_API_KEY).')
  process.exitCode = 1
} else {
  try {
    const result = await generateGeminiContent(
      [{ parts: [{ text: 'Reply with the single word OK.' }] }],
      { temperature: 0, maxOutputTokens: 8 },
    )
    const reply = (result.candidates?.[0]?.content?.parts || [])
      .map((part) => part.text || '')
      .join('')
      .trim()

    if (!reply) throw new Error('Gemini returned no text')
    console.log(`Gemini connectivity succeeded for model ${config.GEMINI_MODEL}.`)
  } catch (error) {
    console.error(
      `Gemini connectivity failed: type=${error.type || 'unknown'} ` +
      `status=${error.status ?? 'none'} elapsed_ms=${error.elapsedMs ?? 0}`,
    )
    process.exitCode = 1
  }
}
