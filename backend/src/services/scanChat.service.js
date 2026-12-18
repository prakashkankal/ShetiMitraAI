import { config } from '../config/env.js'
import { ApiError } from '../utils/ApiError.js'
import { findDiseaseKnowledge, detectQuestionIntent } from './diseaseAdvisoryCatalog.js'
import { generateGeminiContent, GeminiRequestError } from './gemini.service.js'

const HISTORY_LIMIT = 12

const NO_ACTIVE_SCAN_MESSAGE = {
  en: 'Which crop and disease do you mean? Share the disease name or select a saved scan so I can use verified information.',
  mr: 'तुम्हाला कोणते पीक आणि रोग म्हणायचे आहे? प्रमाणित माहिती देण्यासाठी रोगाचे नाव सांगा किंवा जतन केलेली तपासणी निवडा.',
  hi: 'आप किस फसल और बीमारी की बात कर रहे हैं? सत्यापित जानकारी के लिए बीमारी का नाम बताएं या सहेजा हुआ स्कैन चुनें।',
}

const UNAVAILABLE_MESSAGE = {
  en: 'Chat is temporarily unavailable and the local guide has no verified answer for this question. Please retry later or ask a local agricultural adviser.',
  mr: 'चॅट तात्पुरते उपलब्ध नाही आणि या प्रश्नाचे प्रमाणित उत्तर स्थानिक मार्गदर्शिकेत नाही. कृपया नंतर पुन्हा प्रयत्न करा किंवा स्थानिक कृषी तज्ज्ञांचा सल्ला घ्या.',
  hi: 'चैट अभी उपलब्ध नहीं है और स्थानीय गाइड में इस प्रश्न का सत्यापित उत्तर नहीं है। कृपया बाद में फिर कोशिश करें या स्थानीय कृषि विशेषज्ञ से सलाह लें।',
}

const UNCONFIRMED_MESSAGE = {
  en: 'This scan is uncertain, so I cannot treat its disease name as confirmed. Retake a clear leaf photo in daylight or ask a local agricultural adviser to verify it.',
  mr: 'हा तपासणी निकाल अनिश्चित आहे, त्यामुळे रोगाचे नाव निश्चित मानता येत नाही. दिवसाच्या उजेडात स्पष्ट फोटो घ्या किंवा स्थानिक कृषी तज्ज्ञांकडून खात्री करा.',
  hi: 'यह स्कैन अनिश्चित है, इसलिए बीमारी के नाम को पक्का नहीं मान सकता। दिन की रोशनी में साफ फोटो लें या स्थानीय कृषि विशेषज्ञ से पुष्टि कराएँ।',
}

const UNSUPPORTED_MESSAGE = {
  en: 'This scan result is not covered by the local verified disease guide, so I will not guess. Please ask a local agricultural adviser to confirm it.',
  mr: 'हा तपासणी निकाल स्थानिक प्रमाणित रोग मार्गदर्शिकेत नाही, त्यामुळे मी अंदाज लावणार नाही. कृपया स्थानिक कृषी तज्ज्ञांकडून खात्री करा.',
  hi: 'यह स्कैन स्थानीय सत्यापित रोग गाइड में शामिल नहीं है, इसलिए मैं अनुमान नहीं लगाऊँगा। कृपया स्थानीय कृषि विशेषज्ञ से पुष्टि करें।',
}

function firstSentences(value, count = 2) {
  return String(value || '')
    .match(/[^.!?।]+[.!?।]?/g)
    ?.slice(0, count)
    .join(' ')
    .trim() || ''
}

function fallbackTopic(question) {
  const normalized = String(question || '').toLowerCase()
  const intent = detectQuestionIntent(normalized)
  if (intent !== 'management') return intent

  if (/\b(affect|effect|impact|damage|harm|yield loss)\b|परिणाम|नुकसान|प्रभाव|पिकावर काय|पीक पर क्या/i.test(normalized)) {
    return 'symptoms'
  }
  const asksForDetails = /\b(detail|details|detailed|explain|explanation|overview|information|tell me about|more about|what is)\b|माहिती|तपशील|सविस्तर|समजावून|म्हणजे काय|जानकारी|विवरण|विस्तार से|समझाइए|समझाएं|बताइए|बताएं|बताइये|क्या है/i.test(normalized)
  const refersToDisease = /\b(disease|illness|condition|infection|blight|wilt|rot|mildew|rust|this|that|it|its)\b|रोग|बीमारी|झुलसा|हा निकाल|हा रोग|याबद्दल|या रोग|ही बीमारी|इस बीमारी|इस रोग|यह बीमारी|इसके बारे में/i.test(normalized)
  if (asksForDetails && refersToDisease) return 'overview'
  if (/\b(what should i do|what can i do|how do i manage|how to manage|how can i control|care for|next step)\b|काय करावे|काळजी कशी|नियंत्रण कसे|क्या करें|कैसे रोकें|देखभाल/i.test(normalized)) {
    return 'management'
  }
  return null
}

function knowledgeFallback(scan, question, language) {
  const lang = ['mr', 'hi', 'en'].includes(language) ? language : 'en'
  const topic = fallbackTopic(question)
  if (!topic) return null

  const uncertain = scan.status === 'uncertain' || Number(scan.confidence) < 65
  if (uncertain) {
    return {
      en: 'This scan is uncertain, so I cannot give disease-specific advice. Retake a clear leaf photo in daylight or ask a local agricultural adviser to verify it.',
      mr: 'हा तपासणी निकाल अनिश्चित आहे, त्यामुळे रोगविशिष्ट सल्ला देता येत नाही. दिवसाच्या उजेडात स्पष्ट फोटो घ्या किंवा स्थानिक कृषी तज्ज्ञांकडून खात्री करा.',
      hi: 'यह स्कैन अनिश्चित है, इसलिए बीमारी-विशेष सलाह नहीं दी जा सकती। दिन की रोशनी में साफ फोटो लें या स्थानीय कृषि विशेषज्ञ से पुष्टि कराएँ।',
    }[lang]
  }
  if (scan.status === 'healthy') {
    return {
      en: 'The scan found no clear disease signs. Keep monitoring the crop and avoid unnecessary sprays.',
      mr: 'तपासणीत रोगाची ठळक लक्षणे दिसली नाहीत. पिकाची नियमित पाहणी करा आणि अनावश्यक फवारणी टाळा.',
      hi: 'स्कैन में रोग के स्पष्ट लक्षण नहीं मिले। फसल की नियमित निगरानी करें और अनावश्यक छिड़काव से बचें।',
    }[lang]
  }

  const knowledge = findDiseaseKnowledge(scan.cropType, scan.diseaseName, scan.scientificName)
  if (!knowledge) return null

  if (topic === 'overview') {
    const labels = {
      en: { description: 'Description', symptoms: 'Symptoms', causes: 'Possible causes', management: 'Basic management' },
      mr: { description: 'वर्णन', symptoms: 'लक्षणे', causes: 'संभाव्य कारणे', management: 'मूलभूत व्यवस्थापन' },
      hi: { description: 'विवरण', symptoms: 'लक्षण', causes: 'संभावित कारण', management: 'बुनियादी प्रबंधन' },
    }[lang]
    const title = knowledge.title?.[lang] || knowledge.title?.en || scan.diseaseName
    const symptoms = firstSentences(knowledge.sections.symptoms?.[lang] || knowledge.sections.symptoms?.en, 1)
    const causes = firstSentences(knowledge.sections.causes?.[lang] || knowledge.sections.causes?.en, 1)
    const management = firstSentences(
      knowledge.sections.prevention?.[lang] || knowledge.sections.prevention?.en || scan.culturalControl,
      1,
    )
    return [
      `${labels.description}: ${title}.`,
      symptoms && `${labels.symptoms}: ${symptoms}`,
      causes && `${labels.causes}: ${causes}`,
      management && `${labels.management}: ${management}`,
    ].filter(Boolean).join('\n')
  }
  if (topic === 'symptoms' || topic === 'causes' || topic === 'prevention') {
    const section = knowledge.sections[topic]
    return firstSentences(section?.[lang] || section?.en)
  }

  const prevention = knowledge.sections.prevention?.[lang] || knowledge.sections.prevention?.en || ''
  const care = firstSentences(scan.culturalControl || prevention)
  if (topic === 'treatment') {
    const safeNote = {
      en: 'I cannot recommend a pesticide or dose. Confirm the diagnosis with a local agricultural adviser and follow current product-label directions.',
      mr: 'मी कीटकनाशक किंवा मात्रा सुचवू शकत नाही. स्थानिक कृषी तज्ज्ञांकडून निदानाची खात्री करा आणि उत्पादनाच्या सध्याच्या सूचनांचे पालन करा.',
      hi: 'मैं कीटनाशक या मात्रा की सलाह नहीं दे सकता। स्थानीय कृषि सलाहकार से निदान की पुष्टि करें और उत्पाद के वर्तमान निर्देशों का पालन करें।',
    }[lang]
    return [care, safeNote].filter(Boolean).join(' ')
  }

  if (topic === 'management') return care || firstSentences(prevention)
  return null
}

function buildPrompt(scan, previousMessages, question, language) {
  const languageNames = { en: 'English', mr: 'Marathi', hi: 'Hindi' }
  const context = [
    `Crop: ${scan.cropType}`,
    `Scan result: ${scan.diseaseName}`,
    `Uncalibrated model score (not a probability): ${scan.confidence}%`,
    `Uncertainty cutoff: ${scan.confidenceThreshold ?? 65}%`,
    `Scan status: ${scan.status}`,
    `Previous advice: ${scan.symptoms || ''} ${scan.culturalControl || ''} ${scan.proTip || ''}`.trim(),
    `Recent conversation:\n${previousMessages
      .slice(-HISTORY_LIMIT)
      .map(({ sender, text }) => `${sender === 'user' ? 'Farmer' : 'Assistant'}: ${String(text).slice(0, 2000)}`)
      .join('\n') || '(none)'}`,
    `Farmer's latest question: ${question}`,
  ]

  return `You are ShetiMitra, a concise agricultural assistant for Indian farmers. Reply in ${languageNames[language] || 'English'}.
Use the scan and recent conversation as context. Treat uncertain or low-confidence scans as unconfirmed; never claim the image proves a diagnosis. Answer only what the farmer asked. Do not invent pesticide names, doses, or guaranteed cures. For chemical-product questions, recommend confirming the diagnosis with a local agricultural adviser and following the product label.
${context.join('\n')}`
}

export async function answerScanQuestion(scan, previousMessages, question, language = 'en') {
  const lang = ['mr', 'hi', 'en'].includes(language) ? language : 'en'
  if (!scan) return { reply: NO_ACTIVE_SCAN_MESSAGE[lang], source: 'prompt' }

  const startedAt = Date.now()
  const scanKnowledge = findDiseaseKnowledge(scan.cropType, scan.diseaseName, scan.scientificName)
  const confidenceThreshold = Number.isFinite(Number(scan.confidenceThreshold))
    ? Number(scan.confidenceThreshold)
    : 65
  if (scan.status === 'unsupported') {
    return { reply: UNSUPPORTED_MESSAGE[lang], source: 'knowledge-base' }
  }
  if (scan.status === 'uncertain' || Number(scan.confidence) < confidenceThreshold) {
    return { reply: UNCONFIRMED_MESSAGE[lang], source: 'knowledge-base' }
  }
  if (scan.status !== 'healthy' && !scanKnowledge) {
    return { reply: UNSUPPORTED_MESSAGE[lang], source: 'knowledge-base' }
  }

  const localReply = knowledgeFallback(scan, question, lang)
  if (localReply) return { reply: localReply, source: 'knowledge-base' }

  if (config.hasGeminiKey && config.AI_PROVIDER === 'gemini') {
    try {
      const data = await generateGeminiContent(
        [{ parts: [{ text: buildPrompt(scan, previousMessages, question, lang) }] }],
        { temperature: 0.2, maxOutputTokens: 450 },
      )
      const reply = (data.candidates?.[0]?.content?.parts || [])
        .map((part) => part.text || '')
        .join('')
        .trim()
      if (reply) return { reply, source: 'gemini' }
      console.error(`[ScanChat] error_type=empty_response status=200 elapsed_ms=${Date.now() - startedAt}`)
    } catch (error) {
      if (!(error instanceof GeminiRequestError)) {
        const errorType = error instanceof SyntaxError ? 'invalid_model_response' : 'processing'
        console.error(`[ScanChat] error_type=${errorType} status=200 elapsed_ms=${Date.now() - startedAt}`)
      }
      // The Gemini client logs upstream failures; unsupported questions return the localized error below.
    }
  }

  throw new ApiError(503, UNAVAILABLE_MESSAGE[lang], 'GEMINI_UNAVAILABLE')
}

export { knowledgeFallback }
