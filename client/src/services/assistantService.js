import { apiVoiceChat } from '../lib/api.js'

function offlineFallbackReply(query, language = 'en') {
  const q = query.toLowerCase()

  if (q.includes('डाग') || q.includes('धब्बे') || q.includes('spot') || q.includes('करपा') || q.includes('blight') || q.includes('yellow')) {
    return language === 'mr'
      ? 'पानांवरील तपकिरी किंवा पिवळे डाग करपा रोगाची लक्षणे असू शकतात. बाधित खालची पाने काढून टाका, पानांवर पाणी पडू देऊ नका आणि तज्ज्ञांच्या सल्ल्याने मँकोझेब फवारा.'
      : language === 'hi'
      ? 'पत्तियों पर भूरे या पीले धब्बे झुलसा रोग के लक्षण हो सकते हैं। प्रभावित निचली पत्तियां हटा दें, जड़ों में पानी दें और सलाह लेकर फफूंदनाशक छिड़कें।'
      : 'Brown or yellow spots on tomato leaves can be Early Blight. Remove damaged lower leaves, water at the soil base, and take a leaf photo in Detect Disease to confirm.'
  }

  if (q.includes('खत') || q.includes('खाद') || q.includes('fertilizer')) {
    return language === 'mr'
      ? 'फुलोरा व फळधारणा अवस्थेत संतुलित खत व ठिबक सिंचनातून पोषण द्या. अधिक अचूक मात्रेसाठी स्थानिक कृषी केंद्राचा सल्ला घ्या.'
      : language === 'hi'
      ? 'फूल व फल आने के समय संतुलित खाद व सूक्ष्म पोषक तत्व दें। सही मात्रा के लिए नजदीकी कृषि केंद्र से सलाह लें।'
      : 'During flowering and fruiting, apply balanced nutrients through drip irrigation and avoid excess nitrogen.'
  }

  return language === 'mr'
    ? 'पिकाची नियमित पाहणी करा. अचूक तपासणीसाठी "पीक रोग तपासणी" पानावर पानाचा फोटो अपलोड करा किंवा किसान कॉल सेंटर १८००-१८०-१५५१ वर संपर्क साधा.'
    : language === 'hi'
    ? 'फसल की नियमित जांच करें। सटीक जांच के लिए "रोग पहचान" पेज पर पत्ती की फोटो डालें या किसान कॉल सेंटर 1800-180-1551 पर बात करें।'
    : 'Check your leaves regularly. For an instant check, upload a leaf photo on the Detect Disease page or call the Kisan Helpline at 1800-180-1551.'
}

export async function askFarmingAssistant({ text, language = 'en' }) {
  try {
    const res = await apiVoiceChat(text, language)
    const reply = res?.data?.assistant_reply
    if (reply) {
      return { reply, source: 'api', isMockData: false }
    }
  } catch {
    // Fall back gracefully when backend voice endpoint is unreachable
  }

  return {
    reply: offlineFallbackReply(text, language),
    source: 'offline-guide',
    isMockData: true,
  }
}
