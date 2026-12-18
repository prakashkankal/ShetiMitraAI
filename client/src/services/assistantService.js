import { apiVoiceChat } from '../lib/api.js'
import {
  buildUnknownDiseaseClarification,
  detectCrops,
  hasDiseaseOrAdvisoryIntent,
  matchDiseaseAdvisory,
} from './diseaseFallbackCatalog.js'

function offlineFallbackReply(query, language = 'en') {
  const q = query.toLowerCase()
  const hasToken = (marker) =>
    /^[a-z]+$/i.test(marker) ? new RegExp(`\\b${marker}\\b`, 'i').test(q) : q.includes(marker)

  const matchedDisease = matchDiseaseAdvisory(q, language)
  if (matchedDisease) {
    return matchedDisease.reply
  }

  const tomatoSpot =
    (q.includes('tomato') || q.includes('टोमॅटो') || q.includes('टमाटर')) &&
    ['yellow', 'spot', 'spots', 'brown', 'धब्ब', 'डाग', 'पीला', 'पिवळ'].some(hasToken)
  if (tomatoSpot) {
    return language === 'mr'
      ? 'आता काय करावे: पानाच्या वरच्या व खालच्या बाजूचे डाग आणि त्यांचा विस्तार तपासा; गंभीर बाधित पाने काढून सुरक्षितपणे नष्ट करा; पानांवर पाणी टाकू नका; मुळाजवळ सिंचन, निचरा, अंतर आणि तण नियंत्रण ठेवा; हात व औजार स्वच्छ करा. स्पष्ट जवळचे फोटो घ्या आणि निदान व प्रमाणित उपायासाठी स्थानिक कृषी केंद्र किंवा तज्ज्ञाला दाखवा. अंदाजे औषध किंवा मात्रा वापरू नका.'
      : language === 'hi'
      ? 'अब क्या करें: पत्ते के ऊपर व नीचे धब्बों का आकार और फैलाव देखें; गंभीर रूप से प्रभावित पत्तियाँ हटाकर सुरक्षित नष्ट करें; पत्तियों पर पानी न डालें; जड़ों में सिंचाई, जल निकासी, दूरी और खरपतवार नियंत्रण करें; हाथ व उपकरण साफ रखें। स्पष्ट नज़दीकी फोटो लें और निदान व प्रमाणित उपाय के लिए स्थानीय कृषि केंद्र या विशेषज्ञ को दिखाएँ। अनुमानित रसायन या मात्रा न लगाएँ।'
      : 'What to do now: Inspect the spots on both sides of the leaves and how far they have spread; remove severely affected leaves and dispose of them safely; avoid overhead watering; irrigate at the soil/root zone, improve spacing/drainage and weed control, and clean hands/tools. Take clear close-up photos and consult a local Krishi Kendra/agriculture officer or crop adviser for diagnosis and an approved treatment. Do not apply an invented pesticide or dose.'
  }

  const potatoSpot =
    (q.includes('potato') || q.includes('बटाटा') || q.includes('आलू')) &&
    ['yellow', 'spot', 'spots', 'brown', 'black', 'पीला', 'डाग', 'धब्ब'].some(hasToken)
  if (potatoSpot) {
    return language === 'mr'
      ? 'आता काय करावे: पाने, खोडे व कंदाची त्वचा तपासा आणि लक्षणांचा विस्तार नोंदवा; साचलेले पाणी व पानांवर सिंचन टाळा; बाधित अवशेष व कंद वेगळे करा; भविष्यात प्रमाणित रोगमुक्त बियाणे वापरा. स्पष्ट सर्वांग आणि जवळचे पाने/कंद छायाचित्र घेऊन स्थानिक कृषी केंद्राला निदानासाठी दाखवा; अंदाजे औषध किंवा मात्रा वापरू नका.'
      : language === 'hi'
      ? 'अब क्या करें: पत्तियाँ, तना और कंद की त्वचा जाँचकर फैलाव नोट करें; जलभराव व पत्तियों पर सिंचाई से बचें; संक्रमित अवशेष और कंद अलग करें; आगे प्रमाणित रोगमुक्त बीज आलू लें। पूरा पौधा और पत्ती/कंद की स्पष्ट फोटो स्थानीय कृषि केंद्र को निदान के लिए दिखाएँ; अनुमानित रसायन या मात्रा न लगाएँ।'
      : 'What to do now: Inspect leaves, stems and tubers and record symptom spread; avoid waterlogging and overhead irrigation; isolate infected debris/tuber samples; use certified disease-free seed potatoes for future planting. Take clear whole-plant and close-up leaf/tuber photos and consult a local Krishi Kendra/agriculture officer for diagnosis. Do not apply an invented pesticide or dose.'
  }

  const cottonSpot =
    (q.includes('cotton') || q.includes('कापूस') || q.includes('कपास')) &&
    ['yellow', 'spot', 'spots', 'brown', 'lesion', 'पीला', 'डाग', 'धब्ब'].some(hasToken)
  if (cottonSpot) {
    return language === 'mr'
      ? 'आता काय करावे: पाने, कोंब, बोंड आणि झाडातील लक्षणांचा विस्तार तपासा; निचरा व सिंचन नमुने पाहा; नियमित स्काउटिंग/पिवळे चिकट फंस वापरून कीड नोंदवा आणि गंभीर बाधित अवशेष काढा. स्पष्ट सर्वांग व जवळची छायाचित्रे स्थानिक कृषी केंद्राला निदान व प्रमाणित एकत्रित कीड व्यवस्थापनासाठी दाखवा.'
      : language === 'hi'
      ? 'अब क्या करें: पत्तियाँ, टहनियाँ, बॉल और फैलाव जाँचें; जल निकासी व सिंचाई देखें; नियमित स्काउटिंग/पीले ट्रैप से कीट रिकॉर्ड करें और गंभीर प्रभावित अवशेष हटाएँ। पूरा पौधा और नज़दीकी स्पष्ट फोटो स्थानीय कृषि केंद्र को निदान व अनुमोदित एकीकृत कीट प्रबंधन के लिए दिखाएँ।'
      : 'What to do now: Inspect leaves, shoots, bolls and symptom spread; check drainage and irrigation patterns; record pests through regular scouting/yellow traps and remove severely damaged material safely. Take clear whole-plant and close-up photos and consult a local Krishi Kendra/agriculture officer for diagnosis and approved integrated pest management.'
  }

  if (q.includes('sow') || q.includes('planting') || q.includes('पेरणी') || q.includes('लागवड') || q.includes('बुवाई') || q.includes('रोपाई') || q.includes('बोना')) {
    return language === 'mr'
      ? 'योग्य पेरणी/लागवड वेळ स्थान, पाऊस, पिकाची जात आणि मातीच्या तापमानावर अवलंबून असते. स्थानिक शेतकी विभागाच्या कॅलेंडर आणि हवामानाचा सल्ला घ्या.'
      : language === 'hi'
      ? 'उचित बुवाई/रोपाई का समय स्थान, वर्षा, फसल और किस्म पर निर्भर करता है। स्थानीय कृषि विभाग का कैलेंडर और मौसम पूर्वानुमान देखें।'
      : 'The correct sowing or planting time depends on location, rainfall, crop and variety. Follow your local agriculture department calendar and weather forecast.'
  }

  if (q.includes('पांढरी') || q.includes('whitefly') || q.includes('pest') || q.includes('कीट') || q.includes('कीड') || q.includes('अ‍ॅफिड') || q.includes('aphid')) {
    return language === 'mr'
      ? 'प्रभावित पानांची खाली बाजू तपासा आणि पिवळे चिकट फंस वापरा. संक्रमित पाने काढून नष्ट करा आणि स्थानिक कृषी केंद्राच्या सल्ल्याने योग्य उपाय वापरा.'
      : language === 'hi'
      ? 'प्रभावित पत्तों के नीचे जाँच करें और पीले चिपचिपे जाल लगाएँ। संक्रमित पत्तियाँ हटाएँ और स्थानीय कृषि केंद्र की सलाह से उचित उपाय करें।'
      : 'Inspect the undersides of leaves and use yellow sticky traps. Remove heavily infested leaves and consult a local agricultural adviser for an approved treatment.'
  }

  if (q.includes('पाणी') || q.includes('पानी') || q.includes('water') || q.includes('sinc') || q.includes('सिंचाई') || q.includes('irrigation') || q.includes('watering')) {
    return language === 'mr'
      ? 'मातीची वरची २-३ सेमी थर तपासा; ती कोरडी असल्यासच मुळाजवळ हलके खोल सिंचन करा. साचलेले पाणी व पानांवर पाणी टाळा.'
      : language === 'hi'
      ? 'ऊपरी २-३ सेमी मिट्टी जाँचें; सूखी लगे तभी जड़ों के पास हल्की गहरी सिंचाई करें। पानी जमा होने और पत्तियों पर पानी डालने से बचें।'
      : 'Check the top 2–3 cm of soil and irrigate near the roots when dry. Water deeply but less frequently, avoid standing water, and keep foliage dry.'
  }

  if (q.includes('खत') || q.includes('खाद') || q.includes('fertilizer')) {
    return language === 'mr'
      ? 'फुलोरा व फळधारणा अवस्थेत संतुलित खत व ठिबक सिंचनातून पोषण द्या. अधिक अचूक मात्रेसाठी स्थानिक कृषी केंद्राचा सल्ला घ्या.'
      : language === 'hi'
      ? 'फूल व फल आने के समय संतुलित खाद व सूक्ष्म पोषक तत्व दें। सही मात्रा के लिए नजदीकी कृषि केंद्र से सलाह लें।'
      : 'During flowering and fruiting, apply balanced nutrients through drip irrigation and avoid excess nitrogen.'
  }

  if (hasDiseaseOrAdvisoryIntent(q)) {
    return buildUnknownDiseaseClarification(detectCrops(q), language)
  }

  const indianCropMarkers = {
    mr: ['तांदूळ', 'भात', 'गहू', 'कापूस', 'ऊस', 'सोयाबीन', 'मका', 'टोमॅटो', 'बटाटा', 'कांदा', 'हरभरा', 'मोहरी', 'शेंगदाणा', 'बाजरी', 'ज्वारी', 'मिरची', 'वांगी', 'द्राक्ष', 'केळी'],
    hi: ['धान', 'चावल', 'गेहूं', 'कपास', 'गन्ना', 'सोयाबीन', 'मक्का', 'टमाटर', 'आलू', 'प्याज', 'चना', 'सरसों', 'मूंगफली', 'बाजरा', 'ज्वार', 'मिर्च', 'बैंगन', 'अंगूर', 'केला'],
    en: ['rice', 'paddy', 'wheat', 'cotton', 'sugarcane', 'soybean', 'maize', 'corn', 'tomato', 'potato', 'onion', 'chickpea', 'chana', 'mustard', 'groundnut', 'peanut', 'millet', 'bajra', 'jowar', 'sorghum', 'chilli', 'brinjal', 'eggplant', 'grapes', 'banana'],
  }
  if ((indianCropMarkers[language] || indianCropMarkers.en).some((marker) => q.includes(marker))) {
    return language === 'mr'
      ? 'स्थानिक पेरणी, माती, पाऊस आणि पिकाची जातनुसार व्यवस्थापन बदलते. बीज गुणवत्ता, निचरा, नियोजनबद्ध सिंचन, तण नियंत्रण आणि स्थानिक कृषी केंद्राच्या शिफारसींचे पालन करा.'
      : language === 'hi'
      ? 'स्थानीय बुवाई समय, मिट्टी, वर्षा और फसल किस्म के अनुसार प्रबंधन बदलता है। बीज गुणवत्ता, जल निकासी, नियोजित सिंचाई, खरपतवार नियंत्रण और स्थानीय कृषि केंद्र की सलाह लें।'
      : 'Management depends on the local sowing season, soil, rainfall and variety. Check seed quality, drainage, planned irrigation, weed control and local Krishi Kendra recommendations.'
  }

  return language === 'mr'
    ? 'पिकाची नियमित पाहणी करा. अचूक तपासणीसाठी "पीक रोग तपासणी" पानावर पानाचा फोटो अपलोड करा किंवा किसान कॉल सेंटर १८००-१८०-१५५१ वर संपर्क साधा.'
    : language === 'hi'
    ? 'फसल की नियमित जांच करें। सटीक जांच के लिए "रोग पहचान" पेज पर पत्ती की फोटो डालें या किसान कॉल सेंटर 1800-180-1551 पर बात करें।'
    : 'Check your leaves regularly. For an instant check, upload a leaf photo on the Detect Disease page or call the Kisan Helpline at 1800-180-1551.'
}

export async function askFarmingAssistant({ text, language = 'en', useOfflineFallback = true }) {
  try {
    const res = await apiVoiceChat(text, language)
    const reply = res?.data?.assistant_reply
    if (reply) {
      if (res.data.source === 'rule-based') {
        if (!useOfflineFallback) {
          throw new Error('Gemini did not return an AI response. Check the backend logs for a timeout or API error, then try again.')
        }
        return { reply, source: 'rule-based', isMockData: true }
      }
      return { reply, source: 'api', isMockData: false }
    }
    if (!useOfflineFallback) throw new Error('The assistant returned an empty response.')
  } catch (error) {
    if (!useOfflineFallback) throw error
    // Fall back gracefully when backend voice endpoint is unreachable
  }

  return {
    reply: offlineFallbackReply(text, language),
    source: 'offline-guide',
    isMockData: true,
  }
}

export function buildFollowUpPrompt(result, previousMessages, question, language) {
  const languageName = { en: 'English', hi: 'Hindi', mr: 'Marathi' }[language] || 'English'
  const conversation = previousMessages
    .map(({ sender, text }) => `${sender === 'user' ? 'Farmer' : 'Assistant'}: ${text}`)
    .join('\n')
  const predictions = (result.predictions || [])
    .map(({ name, score }) => `${name}: ${score}%`)
    .join('; ')

  return [
    `Answer the farmer's latest follow-up question in ${languageName}.`,
    'Interpret the latest question using the scan details and every earlier question and answer. Resolve references such as "it", "that", or "what you said" from the conversation, and do not repeat or contradict earlier advice.',
    'Reason privately and return only the final answer. If the context is insufficient, ask one focused clarification instead of guessing.',
    'Use all current leaf-scan details and the complete conversation as context.',
    `Crop: ${result.cropType || 'not provided'}`,
    `Scan result: ${result.diseaseName || 'not identified'}`,
    `Scientific name: ${result.scientificName || 'not provided'}`,
    `Uncalibrated model score (not a probability): ${result.confidence ?? 0}%`,
    `Status: ${result.status || 'unknown'}`,
    `Symptoms: ${result.symptoms || result.simpleSummary || 'not provided'}`,
    `Suggested care: ${result.culturalControl || 'not provided'}`,
    `Other predictions: ${predictions || 'not provided'}`,
    `Farmer tip: ${result.proTip || 'not provided'}`,
    conversation ? `Complete conversation:\n${conversation}` : '',
    `Farmer's latest question: ${question}`,
    'Treat uncertain or low-confidence results as unconfirmed. Do not invent pesticide names or doses; advise local expert verification when appropriate.',
  ].filter(Boolean).join('\n')
}
