import { jest } from '@jest/globals'

process.env.GEMINI_API_KEY = ''
process.env.AI_API_KEY = ''
process.env.AI_PROVIDER = 'offline'

const { answerScanQuestion } = await import('../src/services/scanChat.service.js')
const { findDiseaseKnowledge } = await import('../src/services/diseaseAdvisoryCatalog.js')

const earlyBlightScan = {
  cropType: 'Tomato',
  diseaseName: 'Tomato Early Blight',
  scientificName: 'Alternaria solani',
  confidence: 91,
  status: 'high',
  culturalControl: '',
}

describe('scan chat local disease knowledge', () => {
  afterEach(() => {
    jest.restoreAllMocks()
  })

  it('answers general disease details from the catalog when Gemini is disabled', async () => {
    const fetch = jest.spyOn(globalThis, 'fetch')
    const result = await answerScanQuestion(earlyBlightScan, [], 'Give me details about the disease', 'en')

    expect(result.source).toBe('knowledge-base')
    expect(result.reply).toContain('Description: Tomato Early Blight')
    expect(result.reply).toContain('Symptoms:')
    expect(result.reply).toContain('Possible causes:')
    expect(result.reply).toContain('Basic management:')
    expect(result.reply).toContain('Alternaria solani')
    expect(result.reply).toContain('crop rotation')
    expect(fetch).not.toHaveBeenCalled()
  })

  it('answers symptom and prevention questions from the matching entry', async () => {
    const symptoms = await answerScanQuestion(earlyBlightScan, [], 'What are its symptoms?', 'en')
    const prevention = await answerScanQuestion(earlyBlightScan, [], 'How can I prevent it?', 'en')

    expect(symptoms.source).toBe('knowledge-base')
    expect(symptoms.reply).toContain('concentric ring')
    expect(prevention.source).toBe('knowledge-base')
    expect(prevention.reply).toContain('crop rotation')
  })

  it('refuses pesticide dosage requests without exposing a stored recipe', async () => {
    const result = await answerScanQuestion(
      earlyBlightScan,
      [],
      'What dose of Mancozeb should I use per litre?',
      'en',
    )

    expect(result.reply).toContain('cannot recommend a pesticide or dose')
    expect(result.reply).not.toContain('Mancozeb')
    expect(result.reply).not.toMatch(/\d+\s*(g|ml)\s*\/\s*l/i)
  })

  it('recognizes general disease-detail questions in Marathi and Hindi', async () => {
    const marathi = await answerScanQuestion(earlyBlightScan, [], 'या रोगाबद्दल माहिती द्या', 'mr')
    const hindi = await answerScanQuestion(earlyBlightScan, [], 'इस बीमारी के बारे में बताइए', 'hi')

    expect(marathi.reply).toContain('संभाव्य कारणे')
    expect(marathi.reply).toContain('पीक फेरपालट')
    expect(hindi.reply).toContain('संभावित कारण')
    expect(hindi.reply).toContain('फसल चक्र')
  })

  it('canonicalizes case, underscores, and parenthetical labels without accepting conflicts', () => {
    const match = findDiseaseKnowledge(
      'TOMATO',
      'tomato___early_blight (Alternaria_solani)',
      'ALTERNARIA SOLANI',
    )
    expect(match?.id).toBe('tomato_early_blight')

    expect(findDiseaseKnowledge(
      'Tomato',
      'Tomato Early Blight',
      'Phytophthora infestans',
    )).toBeNull()
  })

  it('does not invent details when there is no verified knowledge entry', async () => {
    const fetch = jest.spyOn(globalThis, 'fetch')
    const result = await answerScanQuestion({
      ...earlyBlightScan,
      diseaseName: 'Unlisted crop disease',
      scientificName: 'Unknown pathogen',
    }, [], 'Give me details about the disease', 'en')

    expect(result.reply).toContain('not covered by the local verified disease guide')
    expect(fetch).not.toHaveBeenCalled()
  })

  it('asks which disease the user means when there is no active scan', async () => {
    const result = await answerScanQuestion(null, [], 'Tell me about it', 'en')

    expect(result.source).toBe('prompt')
    expect(result.reply).toContain('Which crop and disease')
  })
})
