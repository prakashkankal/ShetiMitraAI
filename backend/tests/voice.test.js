import request from 'supertest'

process.env.GEMINI_API_KEY = ''
process.env.AI_API_KEY = ''
process.env.AI_PROVIDER = 'offline'

const { default: app } = await import('../src/app.js')

describe('Voice Assistant Module API', () => {
  it('GET /api/v1/voice/health returns service status and supported languages', async () => {
    const res = await request(app).get('/api/v1/voice/health')
    expect(res.status).toBe(200)
    expect(res.body.success).toBe(true)
    expect(res.body.data.status).toBe('ok')
    expect(res.body.data.supported_languages).toHaveProperty('mr')
    expect(res.body.data.supported_languages).toHaveProperty('hi')
    expect(res.body.data.supported_languages).toHaveProperty('en')
    expect(res.body.data.speech_configured).toBe(false)
  })

  it('does not substitute canned text or silent audio for server-side speech processing', async () => {
    const res = await request(app)
      .post('/api/v1/voice')
      .attach('audio', Buffer.from('audio bytes'), 'question.webm')
      .field('language', 'en')

    expect(res.status).toBe(501)
    expect(res.body.code).toBe('VOICE_TRANSCRIPTION_UNAVAILABLE')
    expect(res.body.success).toBe(false)
  })

  it('POST /api/v1/voice/chat generates agricultural guidance in Marathi', async () => {
    const res = await request(app)
      .post('/api/v1/voice/chat')
      .send({ text: 'टोमॅटोच्या पानांवर करपा रोग झाला आहे', language: 'mr' })
    expect(res.status).toBe(200)
    expect(res.body.success).toBe(true)
    expect(res.body.data.selected_language).toBe('mr')
    expect(res.body.data.assistant_reply).toContain('DEMO')
  })

  it('POST /api/v1/voice/chat answers watering questions specifically', async () => {
    const res = await request(app)
      .post('/api/v1/voice/chat')
      .send({ text: 'When should I water tomato plants?', language: 'en' })
    expect(res.status).toBe(200)
    expect(res.body.data.assistant_reply).toContain('top 2–3 cm')
  })

  it('POST /api/v1/voice/chat answers pest questions specifically', async () => {
    const res = await request(app)
      .post('/api/v1/voice/chat')
      .send({ text: 'How do I control whiteflies?', language: 'en' })
    expect(res.status).toBe(200)
    expect(res.body.data.assistant_reply).toContain('yellow sticky traps')
  })

  it('POST /api/v1/voice/chat gives actionable guidance instead of an uncertain fallback', async () => {
    const res = await request(app)
      .post('/api/v1/voice/chat')
      .send({ text: 'What is the best time to sow wheat in my area?', language: 'en' })
    expect(res.status).toBe(200)
    expect(res.body.data.assistant_reply).not.toContain('I do not have a verified answer')
    expect(res.body.data.assistant_reply).toContain('sowing or planting time')
  })

  it('POST /api/v1/voice/chat gives category-specific answers', async () => {
    const watering = await request(app)
      .post('/api/v1/voice/chat')
      .send({ text: 'When should I water tomato plants?', language: 'en' })
    const disease = await request(app)
      .post('/api/v1/voice/chat')
      .send({ text: 'My tomato leaves have brown spots. What disease is it?', language: 'en' })
    expect(watering.body.data.assistant_reply).toContain('top 2–3 cm')
    expect(disease.body.data.assistant_reply).toContain('clear close-up photos')
    expect(watering.body.data.assistant_reply).not.toBe(disease.body.data.assistant_reply)
  })

  it('POST /api/v1/voice/chat gives actionable tomato yellow spot guidance', async () => {
    const res = await request(app)
      .post('/api/v1/voice/chat')
      .send({ text: 'My tomato has yellow spots on leaves. What should I do?', language: 'en' })
    expect(res.status).toBe(200)
    expect(res.body.data.assistant_reply).toContain('What to do now')
    expect(res.body.data.assistant_reply).toContain('Avoid overhead watering')
    expect(res.body.data.assistant_reply).toContain('clear close-up photos')
  })

  it('POST /api/v1/voice/chat gives actionable potato symptom guidance', async () => {
    const res = await request(app)
      .post('/api/v1/voice/chat')
      .send({ text: 'My potato leaves have yellow spots. What should I do?', language: 'en' })
    expect(res.status).toBe(200)
    expect(res.body.data.assistant_reply).toContain('What to do now')
    expect(res.body.data.assistant_reply).toContain('certified disease-free seed potatoes')
  })

  it('POST /api/v1/voice/chat gives actionable cotton symptom guidance', async () => {
    const res = await request(app)
      .post('/api/v1/voice/chat')
      .send({ text: 'My cotton leaves have yellow spots.', language: 'en' })
    expect(res.status).toBe(200)
    expect(res.body.data.assistant_reply).toContain('What to do now')
    expect(res.body.data.assistant_reply).toContain('regular scouting')
  })

  it('POST /api/v1/voice/chat answers about Indian crops', async () => {
    const rice = await request(app)
      .post('/api/v1/voice/chat')
      .send({ text: 'Tell me about rice cultivation.', language: 'en' })
    const wheat = await request(app)
      .post('/api/v1/voice/chat')
      .send({ text: 'What should I know about growing wheat?', language: 'en' })
    expect(rice.status).toBe(200)
    expect(rice.body.data.assistant_reply).toContain('Rice/paddy')
    expect(wheat.body.data.assistant_reply).toContain('Wheat')
  })

  it('POST /api/v1/voice/chat rejects empty queries', async () => {
    const res = await request(app).post('/api/v1/voice/chat').send({ text: '', language: 'en' })
    expect(res.status).toBe(400)
    expect(res.body.success).toBe(false)
  })

  it('POST /api/v1/voice/chat gives distinct answers for different tomato diseases', async () => {
    const queries = [
      { text: 'What is the treatment for tomato early blight?', expected: 'Alternaria solani' },
      { text: 'What should I do for Tomato Late Blight?', expected: 'Phytophthora infestans' },
      { text: 'How to manage Tomato Bacterial Spot?', expected: 'Xanthomonas' },
      { text: 'My tomato has Leaf Mold, what should I do?', expected: 'Passalora fulva' },
      { text: 'How to treat Tomato Septoria Leaf Spot?', expected: 'Septoria lycopersici' },
      { text: 'How to control Tomato Spider Mites?', expected: 'Tetranychus urticae' },
      { text: 'What is Tomato Target Spot?', expected: 'Corynespora cassiicola' },
      { text: 'How to handle Tomato Mosaic Virus?', expected: 'ToMV' },
      { text: 'How to manage Tomato Yellow Leaf Curl Virus?', expected: 'TYLCV' },
    ]

    const replies = []
    for (const q of queries) {
      const res = await request(app)
        .post('/api/v1/voice/chat')
        .send({ text: q.text, language: 'en' })
      expect(res.status).toBe(200)
      expect(res.body.data.assistant_reply).toContain(q.expected)
      replies.push(res.body.data.assistant_reply)
    }

    expect(new Set(replies).size).toBe(queries.length)
  })

  it('POST /api/v1/voice/chat answers different intents differently for the same disease', async () => {
    const symptoms = await request(app)
      .post('/api/v1/voice/chat')
      .send({ text: 'What are the symptoms of tomato early blight?', language: 'en' })
    const causes = await request(app)
      .post('/api/v1/voice/chat')
      .send({ text: 'What causes tomato early blight?', language: 'en' })
    const prevention = await request(app)
      .post('/api/v1/voice/chat')
      .send({ text: 'How can I prevent tomato early blight?', language: 'en' })
    const treatment = await request(app)
      .post('/api/v1/voice/chat')
      .send({ text: 'What is the treatment for tomato early blight?', language: 'en' })

    expect(symptoms.body.data.assistant_reply).toContain('Symptoms:')
    expect(symptoms.body.data.assistant_reply).toContain('target board')
    expect(causes.body.data.assistant_reply).toContain('Causes:')
    expect(causes.body.data.assistant_reply).toContain('overwinter')
    expect(prevention.body.data.assistant_reply).toContain('Prevention:')
    expect(prevention.body.data.assistant_reply).toContain('crop rotation')
    expect(treatment.body.data.assistant_reply).toContain('Treatment & Remedies:')
    expect(treatment.body.data.assistant_reply).toContain('cannot recommend a pesticide or dose')
    expect(treatment.body.data.assistant_reply).not.toContain('Mancozeb')
    expect(treatment.body.data.assistant_reply).not.toMatch(/\d+\s*(g|ml)\/L/i)

    expect(
      new Set([
        symptoms.body.data.assistant_reply,
        causes.body.data.assistant_reply,
        prevention.body.data.assistant_reply,
        treatment.body.data.assistant_reply,
      ]).size
    ).toBe(4)
  })

  it('POST /api/v1/voice/chat gives distinct crop-specific disease answers across crops and intents', async () => {
    const grapeMil = await request(app)
      .post('/api/v1/voice/chat')
      .send({ text: 'What are the symptoms of powdery mildew in grapes?', language: 'en' })
    const riceBlb = await request(app)
      .post('/api/v1/voice/chat')
      .send({ text: 'How can I prevent bacterial leaf blight in rice?', language: 'en' })
    const potatoLate = await request(app)
      .post('/api/v1/voice/chat')
      .send({ text: 'How to manage Potato Late Blight?', language: 'en' })
    const potatoScurf = await request(app)
      .post('/api/v1/voice/chat')
      .send({ text: 'My potato tubers have Black Scurf in soil', language: 'en' })
    const bollworm = await request(app)
      .post('/api/v1/voice/chat')
      .send({ text: 'How to control Cotton Pink Bollworm?', language: 'en' })
    const wheatRust = await request(app)
      .post('/api/v1/voice/chat')
      .send({ text: 'How to manage Wheat Leaf Rust?', language: 'en' })

    expect(grapeMil.body.data.assistant_reply).toContain('Grape Powdery Mildew')
    expect(grapeMil.body.data.assistant_reply).toContain('White-gray powder')
    expect(riceBlb.body.data.assistant_reply).toContain('Rice Bacterial Leaf Blight')
    expect(riceBlb.body.data.assistant_reply).toContain('clean seed')
    expect(potatoLate.body.data.assistant_reply).toContain('Potato Late Blight')
    expect(potatoScurf.body.data.assistant_reply).toContain('Black Scurf')
    expect(bollworm.body.data.assistant_reply).toContain('Pink Bollworm')
    expect(wheatRust.body.data.assistant_reply).toContain('Wheat Leaf Rust')

    const uniqueReplies = new Set([
      grapeMil.body.data.assistant_reply,
      riceBlb.body.data.assistant_reply,
      potatoLate.body.data.assistant_reply,
      potatoScurf.body.data.assistant_reply,
      bollworm.body.data.assistant_reply,
      wheatRust.body.data.assistant_reply,
    ])
    expect(uniqueReplies.size).toBe(6)
  })

  it('POST /api/v1/voice/chat gives disease-specific answers in Marathi and Hindi', async () => {
    const mrEarly = await request(app)
      .post('/api/v1/voice/chat')
      .send({ text: 'टोमॅटो लवकर येणारा करपा उपाय काय?', language: 'mr' })
    const mrLate = await request(app)
      .post('/api/v1/voice/chat')
      .send({ text: 'टोमॅटो उशिरा येणारा करपा लक्षणे काय आहेत?', language: 'mr' })
    const hiEarly = await request(app)
      .post('/api/v1/voice/chat')
      .send({ text: 'टमाटर अगेती झुलसा का इलाज क्या है?', language: 'hi' })
    const hiBollworm = await request(app)
      .post('/api/v1/voice/chat')
      .send({ text: 'कपास में गुलाबी सुंडी से बचाव कैसे करें?', language: 'hi' })

    expect(mrEarly.body.data.assistant_reply).toContain('टोमॅटो लवकर येणारा करपा')
    expect(mrLate.body.data.assistant_reply).toContain('टोमॅटो उशिरा येणारा करपा')
    expect(mrEarly.body.data.assistant_reply).not.toBe(mrLate.body.data.assistant_reply)

    expect(hiEarly.body.data.assistant_reply).toContain('टमाटर अगेती झुलसा')
    expect(hiBollworm.body.data.assistant_reply).toContain('कपास गुलाबी सुंडी')
    expect(hiEarly.body.data.assistant_reply).not.toBe(hiBollworm.body.data.assistant_reply)
  })

  it('POST /api/v1/voice/chat asks for clarification on ambiguous or unknown diseases instead of giving generic remedies', async () => {
    const ambiguousCrop = await request(app)
      .post('/api/v1/voice/chat')
      .send({ text: 'What is the treatment for early blight?', language: 'en' })
    const ambiguousBlight = await request(app)
      .post('/api/v1/voice/chat')
      .send({ text: 'How to prevent tomato blight?', language: 'en' })
    const unknownWithCrop = await request(app)
      .post('/api/v1/voice/chat')
      .send({ text: 'What is the treatment for wheat karnal bunt?', language: 'en' })
    const unknownTomatoDisease = await request(app)
      .post('/api/v1/voice/chat')
      .send({ text: 'What is the remedy for tomato spotted wilt?', language: 'en' })
    const unknownNoCrop = await request(app)
      .post('/api/v1/voice/chat')
      .send({ text: 'How to cure citrus canker?', language: 'en' })

    expect(ambiguousCrop.body.data.assistant_reply).toContain('Which crop are you growing')
    expect(ambiguousCrop.body.data.assistant_reply).toContain('Tomato')
    expect(ambiguousCrop.body.data.assistant_reply).toContain('Potato')

    expect(ambiguousBlight.body.data.assistant_reply).toContain('Early Blight')
    expect(ambiguousBlight.body.data.assistant_reply).toContain('Late Blight')

    expect(unknownWithCrop.body.data.assistant_reply).toContain('do not have verified dataset information')
    expect(unknownWithCrop.body.data.assistant_reply).toContain('Wheat Leaf Rust')
    expect(unknownWithCrop.body.data.assistant_reply).not.toContain('maintain balanced soil fertility')

    expect(unknownTomatoDisease.body.data.assistant_reply).toContain('do not have verified dataset information')
    expect(unknownNoCrop.body.data.assistant_reply).toContain('do not have verified information for this disease')
  })

  it('POST /api/v1/voice/chat handles inflected Marathi/Hindi and short unique disease names', async () => {
    const mrPotatoBlight = await request(app)
      .post('/api/v1/voice/chat')
      .send({ text: 'बटाट्यावर करपा रोग उपाय', language: 'mr' })
    const mosaic = await request(app)
      .post('/api/v1/voice/chat')
      .send({ text: 'remedies for mosaic', language: 'en' })
    const mites = await request(app)
      .post('/api/v1/voice/chat')
      .send({ text: 'remedies for mites', language: 'en' })

    expect(mrPotatoBlight.body.data.assistant_reply).toContain('बटाटा')
    expect(mosaic.body.data.assistant_reply).toContain('Tomato Mosaic Virus')
    expect(mites.body.data.assistant_reply).toContain('cannot recommend a pesticide or dose')
    expect(mites.body.data.assistant_reply).not.toContain('Neem oil')
  })

  it('GET /api/health compatibility route functions correctly', async () => {
    const res = await request(app).get('/api/health')
    expect(res.status).toBe(200)
  })
})

