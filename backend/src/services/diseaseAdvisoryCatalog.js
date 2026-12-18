const CROP_ALIASES = {
  tomato: ['tomato', 'tomatoes', 'टोमॅटो', 'टमाटर', 'tamatar'],
  potato: ['potato', 'potatoes', 'बटाट', 'आलू', 'batata', 'aalu', 'aloo'],
  cotton: ['cotton', 'कापूस', 'कापस', 'कपास', 'kapus', 'kapas'],
  chilli: ['chilli', 'chillies', 'chili', 'pepper', 'मिरची', 'मिरच', 'मिर्च', 'mirchi'],
  brinjal: ['brinjal', 'eggplant', 'aubergine', 'वांग', 'बैंगन', 'baingan', 'vangi'],
  rice: ['rice', 'paddy', 'भात', 'तांदूळ', 'तांदळ', 'धान', 'चावल', 'dhan'],
  onion: ['onion', 'onions', 'कांद', 'प्याज', 'kanda', 'pyaj'],
  wheat: ['wheat', 'गहू', 'गव्हा', 'गेहूं', 'gehu', 'gahu'],
  sugarcane: ['sugarcane', 'sugar cane', 'ऊस', 'उसा', 'ऊसा', 'गन्ना', 'ganna'],
  soybean: ['soybean', 'soya', 'soyabean', 'सोयाबीन'],
  maize: ['maize', 'corn', 'मका', 'मक्या', 'मक्का', 'makka'],
  grapes: ['grape', 'grapes', 'द्राक्ष', 'अंगूर', 'angoor'],
  banana: ['banana', 'bananas', 'केळ', 'केल', 'keli', 'kela'],
  groundnut: ['groundnut', 'peanut', 'peanuts', 'शेंगदाण', 'भुईमूग', 'मूंगफली', 'moongfali'],
}

const CROP_LABELS = {
  tomato: { en: 'Tomato', mr: 'टोमॅटो', hi: 'टमाटर' },
  potato: { en: 'Potato', mr: 'बटाटा', hi: 'आलू' },
  cotton: { en: 'Cotton', mr: 'कापूस', hi: 'कपास' },
  chilli: { en: 'Chilli', mr: 'मिरची', hi: 'मिर्च' },
  brinjal: { en: 'Brinjal', mr: 'वांगी', hi: 'बैंगन' },
  rice: { en: 'Rice / Paddy', mr: 'भात / तांदूळ', hi: 'धान / चावल' },
  onion: { en: 'Onion', mr: 'कांदा', hi: 'प्याज' },
  wheat: { en: 'Wheat', mr: 'गहू', hi: 'गेहूं' },
  sugarcane: { en: 'Sugarcane', mr: 'ऊस', hi: 'गन्ना' },
  soybean: { en: 'Soybean', mr: 'सोयाबीन', hi: 'सोयाबीन' },
  maize: { en: 'Maize', mr: 'मका', hi: 'मक्का' },
  grapes: { en: 'Grapes', mr: 'द्राक्ष', hi: 'अंगूर' },
  banana: { en: 'Banana', mr: 'केळी', hi: 'केला' },
  groundnut: { en: 'Groundnut', mr: 'शेंगदाणा', hi: 'मूंगफली' },
}

// Stems that match inflected Devanagari forms (e.g. बटाटा/बटाटे/बटाट्यावर, कांदा/कांद्यावर).
const PREFIX_CROP_STEMS = new Set([
  'बटाट',
  'कापस',
  'मिरच',
  'वांग',
  'तांदळ',
  'कांद',
  'मक्या',
  'द्राक्ष',
  'केळ',
  'केल',
  'शेंगदाण',
])

const INTENT_MARKERS = {
  symptoms: [
    'symptom', 'symptoms', 'sign', 'signs', 'look like', 'looks like', 'identify', 'identification',
    'recognize', 'recognise', 'appearance',
    'लक्षणे', 'लक्षण', 'ओळख', 'कसा ओळखावा', 'कसे ओळखावे', 'कसे दिसते',
    'लक्षण', 'पहचान', 'कैसे पहचानें', 'कैसे दिखते', 'निशानी',
  ],
  causes: [
    'cause', 'causes', 'caused by', 'why does', 'why do', 'why is', 'reason', 'spread', 'spreads',
    'origin', 'pathogen', 'fungus', 'virus', 'bacteria',
    'कारण', 'कारणे', 'कशामुळे', 'का होतो', 'कसा पसरतो', 'प्रसार',
    'कारण', 'क्यों होता', 'किससे होता', 'कैसे फैलता', 'फैलाव',
  ],
  prevention: [
    'prevent', 'prevention', 'preventive', 'avoid', 'protect', 'protection', 'precaution', 'precautions',
    'stop from getting',
    'प्रतिबंध', 'बचाव', 'कसे टाळावे', 'टाळण्यासाठी', 'रोखण्यासाठी',
    'बचाव', 'रोकथाम', 'कैसे रोकें', 'कैसे बचाएँ', 'कैसे बचाएं', 'सावधानी',
  ],
  treatment: [
    'treatment', 'treat', 'remedy', 'remedies', 'cure', 'medicine', 'spray', 'sprays',
    'fungicide', 'pesticide', 'bactericide', 'miticide', 'control', 'fix', 'dose', 'dosage',
    'per litre', 'per liter', 'g/l', 'ml/l',
    'उपाय', 'उपचार', 'औषध', 'फवारणी', 'नियंत्रण', 'इलाज',
    'उपाय', 'उपचार', 'इलाज', 'दवा', 'दवाई', 'छिड़काव', 'स्प्रे', 'नियंत्रण', 'खुराक', 'मात्रा',
  ],
}

const DISEASE_QUERY_SIGNALS = [
  'disease', 'diseases', 'infected', 'infection', 'blight', 'wilt', 'rot', 'mildew', 'rust', 'smut',
  'canker', 'bunt', 'scab', 'gall', 'mosaic', 'curl', 'scurf', 'anthracnose', 'sigatoka', 'blotch',
  'blast', 'pustule', 'bollworm', 'mite', 'mites', 'septoria', 'phomopsis', 'mold', 'mould', 'tikka',
  'remedy', 'remedies', 'treatment', 'cure', 'symptom', 'symptoms', 'prevent', 'prevention', 'cause', 'causes',
  'रोग', 'रोगा', 'आजारी', 'करपा', 'करप', 'भुरी', 'तांबेरा', 'केवडा', 'चुरडा', 'मुरडा', 'काजळी', 'उपाय', 'उपचार', 'लक्षणे',
  'बीमारी', 'रोग', 'झुलसा', 'मुरझान', 'उकठा', 'गेरुआ', 'रतुआ', 'कंडुआ', 'इलाज', 'दवा', 'लक्षण',
]

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function matchesMarker(normalized, marker) {
  const target = marker.toLowerCase()
  if (/^[\x00-\x7F]+$/.test(target)) {
    const pattern = new RegExp(`\\b${escapeRegex(target)}\\b`, 'i')
    return pattern.test(normalized)
  }
  return normalized.includes(target)
}

export function detectCrops(normalizedText = '') {
  const detected = new Set()
  for (const [cropId, aliases] of Object.entries(CROP_ALIASES)) {
    if (
      aliases.some((alias) =>
        PREFIX_CROP_STEMS.has(alias) ? normalizedText.includes(alias) : matchesMarker(normalizedText, alias)
      )
    ) {
      detected.add(cropId)
    }
  }
  return detected
}

export function detectQuestionIntent(normalizedText = '') {
  const scores = { symptoms: 0, causes: 0, prevention: 0, treatment: 0 }
  for (const [intent, markers] of Object.entries(INTENT_MARKERS)) {
    for (const marker of markers) {
      if (matchesMarker(normalizedText, marker)) {
        scores[intent] += marker.includes(' ') ? 2 : 1
      }
    }
  }
  let bestIntent = 'management'
  let bestScore = 0
  for (const [intent, score] of Object.entries(scores)) {
    if (score > bestScore) {
      bestScore = score
      bestIntent = intent
    }
  }
  return bestIntent
}

export function hasDiseaseOrAdvisoryIntent(normalizedText = '') {
  return DISEASE_QUERY_SIGNALS.some((signal) => matchesMarker(normalizedText, signal))
}

/**
 * Structured disease knowledge base grounded directly in:
 * - tomatoAdvisoryMap.js
 * - potatoAdvisoryMap.js
 * - cottonAdvisoryMap.js
 * - backend/seeds/diseases.seed.js
 * - client/src/pages/GuidancePage.jsx (CROP_DATA)
 */
export const DISEASE_CATALOG = [
  // ── Tomato ─────────────────────────────────────────────────────────────────
  {
    id: 'tomato_early_blight',
    crop: 'tomato',
    scientificName: 'Alternaria solani',
    title: { en: 'Tomato Early Blight', mr: 'टोमॅटो लवकर येणारा करपा', hi: 'टमाटर अगेती झुलसा' },
    aliases: [
      'early blight', 'earlyblight', 'alternaria solani', 'alternaria', 'target board',
      'concentric ring', 'concentric rings', 'लवकर येणारा करपा', 'लवकर येणाऱ्या करप',
      'लवकर करपा', 'अगेती करपा', 'अगेती झुलसा', 'ageti jhulsa', 'ageti karpa', 'lavkar yenara karpa',
    ],
    sections: {
      symptoms: {
        en: 'Dark brown to black spots with concentric ring ("target board") patterns appear on older lower leaves, often with yellow halos around the spots, leading to premature leaf drop.',
        mr: 'जुन्या खालच्या पानांवर वर्तुळाकार ("target board") गडद तपकिरी ते काळे डाग आणि सभोवती पिवळे वलय दिसते; पुढे पाने लवकर गळतात.',
        hi: 'पुरानी निचली पत्तियों पर छल्लेदार ("target board") गहरे भूरे से काले धब्बे और चारों ओर पीला घेरा दिखता है, जिससे पत्तियाँ समय से पहले गिरती हैं।',
      },
      causes: {
        en: 'Caused by the fungus Alternaria solani. Its spores overwinter in dry crop debris and soil and spread in warm, damp conditions (22–28°C, high humidity >80%).',
        mr: 'हा रोग Alternaria solani नावाच्या बुरशीमुळे होतो. तिचे बीजाणू वाळलेल्या पिकांच्या अवशेषांत व मातीत टिकतात आणि उष्ण-दमट हवामानात (२२–२८°C, >८०% आर्द्रता) पसरतात.',
        hi: 'यह Alternaria solani फफूंद से होता है। इसके बीजाणु सूखे फसल अवशेष व मिट्टी में रहते हैं और गर्म व नम मौसम (22–28°C, >80% नमी) में फैलते हैं।',
      },
      prevention: {
        en: 'Practice a 2 to 3-year crop rotation avoiding tomato, potato, brinjal, and chilli. Maintain ~60 cm plant spacing for airflow, remove infected debris, and water at the soil base via drip instead of overhead irrigation.',
        mr: 'टोमॅटो, बटाटा, वांगी व मिरची टाळून २ ते ३ वर्षे पीक फेरपालट करा. हवा खेळती राहण्यासाठी ~६० सेमी अंतर ठेवा, बाधित अवशेष नष्ट करा आणि वरून पाण्याऐवजी मुळाशी ठिबक सिंचन करा.',
        hi: 'टमाटर, आलू, बैंगन व मिर्च से बचते हुए 2–3 साल का फसल चक्र अपनाएँ। हवा के लिए ~60 सेमी दूरी रखें, संक्रमित अवशेष हटाएँ और ऊपर से सिंचाई के बजाय जड़ों में ड्रिप से पानी दें।',
      },
      treatment: {
        en: 'Prune and destroy infected lower leaves and keep foliage dry. As listed in the ShetiMitra advisory dataset, consult your local Krishi Kendra before spraying Mancozeb 75% WP @ 2.5 g/L or Copper Oxychloride 50% WP @ 3.0 g/L (or Azoxystrobin 23% SC @ 1.0 ml/L / Difenoconazole 25% EC @ 0.5 ml/L for active spread), and observe the 7-day pre-harvest waiting interval.',
        mr: 'बाधित खालची पाने काढून नष्ट करा व पाने कोरडी ठेवा. शेतीमित्र मार्गदर्शकानुसार स्थानिक कृषी केंद्राच्या सल्ल्याने मँकोझेब ७५% WP @ २.५ ग्रॅम/लिटर किंवा कॉपर ऑक्सिक्लोराईड ५०% WP @ ३.० ग्रॅम/लिटर (किंवा सक्रिय प्रसारात अझोक्सिस्ट्रोबिन २३% SC @ १.० मिली/लिटर) फवारा व काढणीपूर्वी ७ दिवसांचा प्रतीक्षा कालावधी पाळा.',
        hi: 'संक्रमित निचली पत्तियाँ तोड़कर नष्ट करें और पत्तियाँ सूखी रखें। शेतीमित्र डेटासेट के अनुसार स्थानीय कृषि केंद्र की सलाह से मैन्कोज़ेब 75% WP @ 2.5 ग्राम/लीटर या कॉपर ऑक्सीक्लोराइड 50% WP @ 3.0 ग्राम/लीटर (तेज फैलाव में एज़ोक्सीस्ट्रोबिन 23% SC @ 1.0 मिली/लीटर) का छिड़काव करें और 7 दिन का प्रतीक्षा अंतराल रखें।',
      },
    },
  },
  {
    id: 'tomato_late_blight',
    crop: 'tomato',
    scientificName: 'Phytophthora infestans',
    title: { en: 'Tomato Late Blight', mr: 'टोमॅटो उशिरा येणारा करपा', hi: 'टमाटर पछेती झुलसा' },
    aliases: [
      'late blight', 'lateblight', 'phytophthora infestans', 'phytophthora',
      'white velvety', 'water-soaked patches', 'उशिरा येणारा करपा', 'उशिरा येणाऱ्या करप',
      'उशिरा करपा', 'पछेती करपा', 'पछेती झुलसा', 'pacheti jhulsa', 'pacheti karpa', 'ushira yenara karpa',
    ],
    sections: {
      symptoms: {
        en: 'Large, irregular, water-soaked dark olive/brown-black patches on leaves and stems that expand rapidly, with delicate white mold on the leaf underside in cool, humid mornings, plus brown firm rot on fruits.',
        mr: 'पाने व खोडावर पाण्याने भिजलेले अनियमित गडद काळे/तपकिरी चट्टे वेगाने पसरतात; दमट सकाळी पानाखाली पांढरी बुरशी व फळांवर तपकिरी कुज दिसते.',
        hi: 'पत्तियों व तने पर पानी से भीगे अनियमित गहरे भूरे-काले धब्बे तेजी से फैलते हैं, नम सुबह पत्ती के नीचे सफेद फफूंद और फलों पर भूरी सड़न दिखती है।',
      },
      causes: {
        en: 'Caused by the oomycete (water mold) Phytophthora infestans, favored by cool, foggy, or rainy weather (15–22°C, humidity >85%) and infected potato/tomato plant debris.',
        mr: 'हा रोग Phytophthora infestans या जल-बुरशीमुळे होतो आणि थंड, धुके किंवा पावसाळी हवामानात (१५–२२°C, >८५% आर्द्रता) तसेच बाधित बटाटा/टोमॅटो अवशेषांमुळे वेगाने पसरतो.',
        hi: 'यह Phytophthora infestans (वॉटर मोल्ड) से होता है और ठंडे, कोहरे या बारिश के मौसम (15–22°C, >85% नमी) तथा संक्रमित पौध सामग्री से तेजी से फैलता है।',
      },
      prevention: {
        en: 'Use healthy seedlings, improve airflow and prompt field drainage to eliminate standing puddles, avoid excessive nitrogen top-dressing during foggy weather, and destroy nearby volunteer tomato and potato plants.',
        mr: 'निरोगी रोपे वापरा, हवा खेळती ठेवा व शेतात पाणी साचू न देता जलद निचरा करा, धुक्यात जास्त नत्र खत टाळा आणि जवळचे स्वयंउगवलेले बटाटा/टोमॅटोचे रोप नष्ट करा.',
        hi: 'स्वस्थ पौध लगाएँ, हवा का प्रवाह व जल निकासी सुधारें, कोहरे में अधिक नाइट्रोजन न दें और पास के स्व-उगे टमाटर व आलू के पौधे नष्ट करें।',
      },
      treatment: {
        en: 'Uproot and destroy severely affected plants promptly. As listed in the ShetiMitra advisory dataset, consult your local Krishi Kendra before applying Metalaxyl 8% + Mancozeb 64% WP @ 2.5 g/L (or Chlorothalonil 75% WP @ 2 g/L / Cymoxanil 8% + Mancozeb 64% WP @ 2 g/L) before rain or spread.',
        mr: 'तीव्र बाधित झाडे तात्काळ उपटून नष्ट करा. शेतीमित्र मार्गदर्शकानुसार पाऊस किंवा प्रसारापूर्वी स्थानिक कृषी केंद्राच्या सल्ल्याने मेटॅलॅक्सिल ८% + मँकोझेब ६४% WP @ २.५ ग्रॅम/लिटर (किंवा क्लोरोथॅलोनिल ७५% WP @ २ ग्रॅम/लिटर / सायमोक्सॅनिल ८% + मँकोझेब ६४% WP @ २ ग्रॅम/लिटर) फवारणी करा.',
        hi: 'गंभीर संक्रमित पौधे तुरंत उखाड़कर नष्ट करें। शेतीमित्र डेटासेट के अनुसार बारिश या फैलाव से पहले कृषि केंद्र की सलाह से मेटालैक्सिल 8% + मैन्कोज़ेब 64% WP @ 2.5 ग्राम/लीटर (या क्लोरोथैलोनिल 75% WP @ 2 ग्राम/लीटर / सायमोक्सैनिल 8% + मैन्कोज़ेब 64% WP @ 2 ग्राम/लीटर) का छिड़काव करें।',
      },
    },
  },
  {
    id: 'tomato_bacterial_spot',
    crop: 'tomato',
    scientificName: 'Xanthomonas campestris pv. vesicatoria',
    title: { en: 'Tomato Bacterial Spot', mr: 'टोमॅटो जीवाणूजन्य ठिपके', hi: 'टमाटर जीवाणु धब्बा' },
    aliases: ['bacterial spot', 'xanthomonas', 'water-soaked spots', 'जीवाणू ठिपके', 'जीवाणूजन्य ठिपके', 'जीवाणु धब्बा'],
    sections: {
      symptoms: {
        en: 'Small dark, water-soaked spots on leaves and stems that turn brown or black with yellow halos.',
        mr: 'पाने व खोडावर लहान, पाण्याने भिजलेले गडद ठिपके येतात आणि नंतर ते पिवळ्या वलयासह तपकिरी किंवा काळे होतात.',
        hi: 'पत्तियों और तने पर छोटे, पानी से भीगे गहरे धब्बे बनते हैं जो बाद में पीले घेरे के साथ भूरे या काले हो जाते हैं।',
      },
      causes: {
        en: 'Caused by the bacterium Xanthomonas campestris pv. vesicatoria, spread via infected seeds, splashing water from overhead sprinklers/rain, and working in wet fields.',
        mr: 'हा रोग Xanthomonas जीवाणूमुळे होतो; बाधित बियाणे, वरून पाणी देण्याचे शिंतोडे आणि ओली असताना शेतात काम केल्याने पसरतो.',
        hi: 'यह Xanthomonas जीवाणु से होता है और संक्रमित बीज, ऊपर से सिंचाई या बारिश की छींट तथा गीले खेत में काम करने से फैलता है।',
      },
      prevention: {
        en: 'Use disease-free seeds, avoid overhead sprinkler irrigation during humid weather, water at the soil base, and avoid working among wet plants.',
        mr: 'रोगमुक्त बियाणे वापरा, दमट हवामानात स्प्रिंकलरऐवजी मुळाजवळ पाणी द्या आणि पाने ओली असताना शेतात काम करणे टाळा.',
        hi: 'रोगमुक्त बीज बोएँ, नम मौसम में ऊपर से छिड़काव सिंचाई से बचें, जड़ों में पानी दें और गीले पौधों के बीच काम न करें।',
      },
      treatment: {
        en: 'Remove heavily infected leaves safely and keep foliage dry. As advised in our dataset, spray Copper Oxychloride 50% WP @ 2.5–3 g/L water only after confirming with your local Krishi Kendra.',
        mr: 'जास्त बाधित पाने सुरक्षित काढा व पाने कोरडी ठेवा. आमच्या मार्गदर्शकानुसार स्थानिक कृषी केंद्राच्या सल्ल्याने कॉपर ऑक्सिक्लोराईड ५०% WP @ २.५–३ ग्रॅम/लिटर पाण्यात फवारणी करा.',
        hi: 'अधिक संक्रमित पत्तियाँ सुरक्षित हटाएँ और पत्तियाँ सूखी रखें। डेटासेट के अनुसार स्थानीय कृषि केंद्र की सलाह से कॉपर ऑक्सीक्लोराइड 50% WP @ 2.5–3 ग्राम/लीटर पानी में छिड़काव करें।',
      },
    },
  },
  {
    id: 'tomato_leaf_mold',
    crop: 'tomato',
    scientificName: 'Passalora fulva',
    title: { en: 'Tomato Leaf Mold', mr: 'टोमॅटो पानावरील बुरशी', hi: 'टमाटर पत्ती फफूंद' },
    aliases: ['leaf mold', 'leaf mould', 'passalora fulva', 'olive-green', 'velvety mold', 'पानावरील बुरशी', 'पत्ती फफूंद', 'पत्ती का फफूंद'],
    sections: {
      symptoms: {
        en: 'Pale yellow patches appear on the upper leaf surface with olive-green to grayish velvety mold on the underside.',
        mr: 'पानाच्या वरच्या बाजूला फिकट पिवळे चट्टे आणि खालच्या बाजूला हिरवट-राखाडी मखमली बुरशी दिसते.',
        hi: 'पत्ती की ऊपरी सतह पर हल्के पीले धब्बे और निचली सतह पर जैतूनी-हरे से भूरे रंग की मखमली फफूंद दिखती है।',
      },
      causes: {
        en: 'Caused by the fungus Passalora fulva, thriving in high humidity and poor ventilation, especially in polyhouses or crowded canopies.',
        mr: 'हा रोग Passalora fulva बुरशीमुळे होतो; विशेषतः पॉलीहाऊसमध्ये जास्त आर्द्रता व हवा खेळती नसल्यास वेगाने वाढतो.',
        hi: 'यह Passalora fulva फफूंद से होता है और विशेषकर पॉलीहाउस या घनी फसल में अधिक नमी व कम हवा के कारण बढ़ता है।',
      },
      prevention: {
        en: 'Maintain good ventilation (especially in polyhouses), space plants well, prune lower leaves for air circulation, and avoid wetting foliage.',
        mr: 'विशेषतः पॉलीहाऊसमध्ये हवा खेळती ठेवा, रोपांत योग्य अंतर राखा, खालची पाने छाटा आणि पानांवर पाणी पडू देऊ नका.',
        hi: 'पॉलीहाउस व खेत में अच्छी हवा का प्रवाह रखें, पौधों में उचित दूरी रखें, निचली पत्तियाँ छांटें और पत्तियाँ गीली न होने दें।',
      },
      treatment: {
        en: 'Prune affected lower leaves and improve airflow immediately. Specific chemical dosages are not listed in our dataset for Leaf Mold—consult your local Krishi Kendra for a suitable registered protective fungicide if spread continues.',
        mr: 'बाधित खालची पाने छाटा आणि हवा खेळती ठेवा. या रोगासाठी आमच्या डेटासेटमध्ये निश्चित औषध मात्रा दिलेली नाही—प्रादुर्भाव वाढल्यास स्थानिक कृषी केंद्राकडून प्रमाणित बुरशीनाशकाची माहिती घ्या.',
        hi: 'प्रभावित निचली पत्तियाँ हटाएँ और हवा बढ़ाएँ। हमारे डेटासेट में लीफ मोल्ड के लिए निश्चित दवा मात्रा दर्ज नहीं है—फैलाव बढ़ने पर उपयुक्त पंजीकृत फफूंदनाशी के लिए स्थानीय कृषि केंद्र से सलाह लें।',
      },
    },
  },
  {
    id: 'tomato_septoria_leaf_spot',
    crop: 'tomato',
    scientificName: 'Septoria lycopersici',
    title: { en: 'Tomato Septoria Leaf Spot', mr: 'टोमॅटो सेप्टोरिया पानांवरील ठिपके', hi: 'टमाटर सेप्टोरिया पत्ती धब्बा' },
    aliases: ['septoria', 'septoria leaf spot', 'gray centers', 'grey centers', 'सेप्टोरिया'],
    sections: {
      symptoms: {
        en: 'Many small circular spots with dark brown borders and light gray/pale centers appear first on older lower leaves.',
        mr: 'खालच्या जुन्या पानांवर गडद तपकिरी कडा आणि मध्यभागी फिकट राखाडी असे अनेक लहान गोल ठिपके प्रथम दिसतात.',
        hi: 'निचली पुरानी पत्तियों पर गहरे भूरे किनारों और हल्के भूरे-सफेद केंद्र वाले कई छोटे गोल धब्बे पहले दिखते हैं।',
      },
      causes: {
        en: 'Caused by the fungus Septoria lycopersici, spread by splashing water from soil and surviving on old tomato crop debris.',
        mr: 'हा रोग Septoria lycopersici बुरशीमुळे होतो; जमिनीतील पाण्याच्या शिंतोड्यांनी पसरतो आणि जुन्या पिकाच्या अवशेषांत टिकतो.',
        hi: 'यह Septoria lycopersici फफूंद से होता है जो पानी की छींट से फैलता है और फसल के पुराने अवशेषों में जीवित रहता है।',
      },
      prevention: {
        en: 'Mulch around the plant base to stop soil splash, rotate crops, avoid working among wet plants, water only at the roots, and clean up old tomato debris after harvest.',
        mr: 'मातीचे शिंतोडे टाळण्यासाठी मुळाभोवती आच्छादन (mulching) करा, पीक फेरपालट करा, फक्त मुळाशी पाणी द्या व काढणीनंतर अवशेष स्वच्छ करा.',
        hi: 'मिट्टी की छींट रोकने के लिए मल्चिंग करें, फसल चक्र अपनाएँ, केवल जड़ों में पानी दें और कटाई के बाद पुराने अवशेष साफ करें।',
      },
      treatment: {
        en: 'Prune and dispose of infected lower leaves away from the crop. Consult your local Krishi Kendra regarding Mancozeb 75% WP @ 2.5 g/L or Chlorothalonil as recommended locally.',
        mr: 'बाधित खालची पाने काढून शेताबाहेर नष्ट करा. स्थानिक कृषी केंद्राच्या शिफारसीनुसार मँकोझेब ७५% WP @ २.५ ग्रॅम/लिटर किंवा क्लोरोथॅलोनिल फवारणी करा.',
        hi: 'संक्रमित निचली पत्तियाँ हटाकर खेत से दूर नष्ट करें। स्थानीय कृषि केंद्र की सलाह से मैन्कोज़ेब 75% WP @ 2.5 ग्राम/लीटर या क्लोरोथैलोनिल का छिड़काव करें।',
      },
    },
  },
  {
    id: 'tomato_spider_mites',
    crop: 'tomato',
    scientificName: 'Tetranychus urticae',
    title: { en: 'Tomato Two-Spotted Spider Mites', mr: 'टोमॅटो कोळी कीड', hi: 'टमाटर लाल मकड़ी / माइट्स' },
    aliases: [
      'spider mite', 'spider mites', 'two-spotted spider mite', 'two spotted spider mite',
      'mite', 'mites', 'tetranychus', 'fine webbing', 'bronzing',
      'कोळी', 'लाल कोळी', 'मकड़ी', 'लाल मकड़ी', 'घुन', 'माइट',
    ],
    sections: {
      symptoms: {
        en: 'Tiny yellow speckles on leaves, bronzing or dry curling foliage, and fine webbing on the underside of leaves.',
        mr: 'पानांवर बारीक पिवळे ठिपके, तांबूस छटा किंवा कोरडी वाकलेली पाने आणि पानांच्या खालच्या बाजूला बारीक जाळी दिसते.',
        hi: 'पत्तियों पर बारीक पीले दाने, तांबे जैसा रंग या सूखी मुड़ी पत्तियाँ और पत्ती की निचली सतह पर महीन जाला दिखता है।',
      },
      causes: {
        en: 'Caused by Tetranychus urticae (two-spotted spider mites), which multiply rapidly in hot, dry, dusty weather and drought-stressed plants.',
        mr: 'ही Tetranychus urticae कोळी कीड उष्ण, कोरड्या व धूळयुक्त हवामानात तसेच पाण्याचा ताण असलेल्या पिकांत वेगाने वाढते.',
        hi: 'यह Tetranychus urticae मकड़ी-माइट गर्म, सूखे व धूल भरे मौसम और पानी के तनाव वाले पौधों में तेजी से बढ़ती है।',
      },
      prevention: {
        en: 'Keep tomato plants well watered to avoid drought stress and dust buildup, and inspect the underside of leaves regularly during hot dry weather.',
        mr: 'उष्ण व कोरड्या हवामानात पिकाला पाण्याचा ताण येऊ देऊ नका आणि पानांच्या खालच्या बाजूची नियमित तपासणी करा.',
        hi: 'गर्म व सूखे मौसम में पौधों को पर्याप्त पानी दें ताकि सूखे का तनाव न हो, और पत्तियों की निचली सतह नियमित जाँचें।',
      },
      treatment: {
        en: 'Spray water gently on leaf undersides in the morning and remove heavily infested leaves. Use Neem oil (1500 ppm @ 5 ml/L) or a recommended miticide after consulting your local Krishi Kendra.',
        mr: 'सकाळी पानांच्या खालच्या बाजूवर हळुवार पाण्याचा फवारा मारा आणि जास्त बाधित पाने काढा. स्थानिक कृषी केंद्राच्या सल्ल्याने निंबोळी तेल (१५०० ppm @ ५ मिली/लिटर) किंवा शिफारस केलेले कोळीनाशक वापरा.',
        hi: 'सुबह पत्तियों की निचली सतह पर हल्का पानी छिड़कें और अधिक प्रभावित पत्तियाँ हटाएँ। स्थानीय कृषि केंद्र की सलाह से नीम तेल (1500 ppm @ 5 मिली/लीटर) या अनुमोदित माइटनाशी उपयोग करें।',
      },
    },
  },
  {
    id: 'tomato_target_spot',
    crop: 'tomato',
    scientificName: 'Corynespora cassiicola',
    title: { en: 'Tomato Target Spot', mr: 'टोमॅटो टार्गेट स्पॉट', hi: 'टमाटर टारगेट स्पॉट' },
    aliases: ['target spot', 'corynespora', 'टार्गेट स्पॉट', 'लक्ष्य धब्बा'],
    sections: {
      symptoms: {
        en: 'Brown circular spots with faint concentric rings that can merge and cause leaves to yellow and drop.',
        mr: 'पानांवर फिकट वर्तुळाकार कड्यांचे तपकिरी गोल डाग पडून ते एकत्र होतात आणि पाने पिवळी पडून गळतात.',
        hi: 'पत्तियों पर हल्के छल्लों वाले भूरे गोल धब्बे बनते हैं जो आपस में मिलकर पत्ती को पीला कर गिरा देते हैं।',
      },
      causes: {
        en: 'Caused by the fungus Corynespora cassiicola, favored by foliage touching wet soil, high humidity, and dense rows.',
        mr: 'हा रोग Corynespora cassiicola बुरशीमुळे होतो; पाने ओल्या मातीला लागल्यास, दाट पिकात व दमटपणात वाढतो.',
        hi: 'यह Corynespora cassiicola फफूंद से होता है और गीली मिट्टी से पत्तियों के संपर्क व घनी फसल की नमी में बढ़ता है।',
      },
      prevention: {
        en: 'Stake tomato plants properly to keep foliage off wet soil, improve airflow between rows, and avoid overhead irrigation.',
        mr: 'पाने ओल्या मातीपासून दूर ठेवण्यासाठी रोपांना आधार (staking) द्या, ओळींत हवा खेळती ठेवा व वरून सिंचन टाळा.',
        hi: 'पत्तियों को गीली मिट्टी से दूर रखने हेतु पौधों को सहारा (staking) दें, कतारों में हवा का प्रवाह रखें व ऊपर से सिंचाई से बचें।',
      },
      treatment: {
        en: 'Remove affected lower leaves and improve row airflow. Consult your local Krishi Kendra before applying a protective fungicide such as Mancozeb or Azoxystrobin.',
        mr: 'बाधित खालची पाने काढून हवा खेळती ठेवा. स्थानिक कृषी केंद्राच्या सल्ल्याने मँकोझेब किंवा अझोक्सिस्ट्रोबिन यांसारखे संरक्षक बुरशीनाशक वापरा.',
        hi: 'प्रभावित निचली पत्तियाँ हटाएँ और हवा बढ़ाएँ। स्थानीय कृषि केंद्र की सलाह से मैन्कोज़ेब या एज़ोक्सीस्ट्रोबिन जैसा संरक्षक फफूंदनाशी उपयोग करें।',
      },
    },
  },
  {
    id: 'tomato_mosaic_virus',
    crop: 'tomato',
    scientificName: 'Tomato mosaic virus (ToMV)',
    title: { en: 'Tomato Mosaic Virus', mr: 'टोमॅटो मोझॅक विषाणू', hi: 'टमाटर मोज़ेक वायरस' },
    aliases: ['mosaic virus', 'tomato mosaic', 'mosaic', 'tomv', 'mottled', 'मोझॅक', 'मोज़ेक', 'मोजेक'],
    sections: {
      symptoms: {
        en: 'Light and dark green mottled patches on leaves, narrow or distorted leaf growth, and stunted plants.',
        mr: 'पानांवर फिकट व गडद हिरव्या रंगाचे ठिपके (mottling), अरुंद किंवा वेडीवाकडी पाने आणि झाडाची खुंटलेली वाढ दिसते.',
        hi: 'पत्तियों पर हल्के और गहरे हरे रंग के चकत्ते, संकरी या मुड़ी पत्तियाँ और पौधे की रुकी हुई बढ़वार दिखती है।',
      },
      causes: {
        en: 'Caused by Tomato mosaic virus (ToMV), which spreads very easily by touch (hands, tools, clothing) and contaminated tobacco or seed.',
        mr: 'हा रोग Tomato mosaic virus (ToMV) मुळे होतो; हात, औजारे, कपडे यांच्या स्पर्शाने तसेच रोपांजवळ तंबाखूच्या वापराने सहज पसरतो.',
        hi: 'यह Tomato mosaic virus (ToMV) से होता है और स्पर्श (हाथ, औज़ार) तथा पौध के पास तंबाकू के संपर्क से आसानी से फैलता है।',
      },
      prevention: {
        en: 'Wash hands and tools with soap before touching healthy plants, do not use tobacco near tomato seedlings, and plant virus-free seeds/resistant varieties.',
        mr: 'निरोगी रोपांना हात लावण्यापूर्वी हात व औजारे साबणाने धुवा, रोपांजवळ तंबाखू वापरू नका आणि विषाणूमुक्त बियाणे वापरा.',
        hi: 'स्वस्थ पौधों को छूने से पहले हाथ व औज़ार साबुन से धोएँ, पौध के पास तंबाकू का उपयोग न करें और रोगमुक्त बीज बोएँ।',
      },
      treatment: {
        en: 'No chemical spray cures viral infections. Uproot and destroy infected plants early and focus strictly on hand/tool sanitation to protect healthy plants.',
        mr: 'कोणतेही रासायनिक औषध विषाणू बरा करत नाही. बाधित रोपे लवकर उपटून नष्ट करा आणि निरोगी पिकासाठी हात व औजारांची स्वच्छता पाळा.',
        hi: 'कोई भी रासायनिक स्प्रे वायरस को ठीक नहीं कर सकता। संक्रमित पौधे जल्दी उखाड़कर नष्ट करें और स्वस्थ पौधों के बचाव हेतु हाथ व औज़ार की स्वच्छता रखें।',
      },
    },
  },
  {
    id: 'tomato_leaf_curl',
    crop: 'tomato',
    scientificName: 'Tomato yellow leaf curl virus (TYLCV / ToLCV)',
    title: { en: 'Tomato Yellow Leaf Curl Virus', mr: 'टोमॅटो चुरडा-मुरडा विषाणू', hi: 'टमाटर पत्ती मरोड़ वायरस' },
    aliases: [
      'yellow leaf curl', 'leaf curl', 'leafcurl', 'curl virus', 'curl', 'tylcv', 'tolcv',
      'upward curling', 'चुरडा', 'मुरडा', 'चुरडा-मुरडा', 'पर्ण कुंचन', 'पत्ती मरोड़', 'churda', 'murda',
    ],
    sections: {
      symptoms: {
        en: 'Upward and inward curling of leaf edges with puckering, yellowing between veins, small crumpled leaves, blossom drop, and stunted bushy plant growth.',
        mr: 'पानांच्या कडा वर व आत वाकून पाने लहान व चुरगळलेली दिसतात, शिरांमध्ये पिवळेपणा येतो, फुले गळतात व झाडाची वाढ खुंटते.',
        hi: 'पत्तियों के किनारे ऊपर व अंदर मुड़कर छोटे व सिकुड़े हो जाते हैं, शिराओं के बीच पीलापन आता है, फूल गिरते हैं और पौधा झाड़ीनुमा व बौना रह जाता है।',
      },
      causes: {
        en: 'Caused by Tomato Leaf Curl Virus (TYLCV / ToLCNDV), transmitted by whiteflies (Bemisia tabaci), especially during warm dry spells (28–35°C) that trigger whitefly breeding.',
        mr: 'हा विषाणूजन्य रोग पांढऱ्या माशीमुळे (Bemisia tabaci) पसरतो; विशेषतः उष्ण व कोरड्या हवामानात (२८–३५°C) पांढऱ्या माशीचा प्रादुर्भाव वाढल्यास वेगाने पसरतो.',
        hi: 'यह वायरस सफेद मक्खी (Bemisia tabaci) से फैलता है; विशेषकर गर्म व सूखे मौसम (28–35°C) में सफेद मक्खी बढ़ने पर तेजी से फैलता है।',
      },
      prevention: {
        en: 'Grow resistant varieties, protect young nursery seedlings with fine insect-proof netting, plant 3–4 border rows of maize or sorghum around the tomato plot, and install 15–20 yellow sticky traps per acre.',
        mr: 'रोगप्रतिकारक वाण निवडा, रोपवाटिकेत कीटक-प्रतिबंधक जाळी वापरा, शेताभोवती मका किंवा ज्वारीच्या ३–४ ओळी लावा आणि एकरी १५–२० पिवळे चिकट सापळे लावा.',
        hi: 'प्रतिरोधी किस्में बोएँ, नर्सरी में कीट-जाली लगाएँ, खेत के किनारे मक्का या ज्वार की 3–4 कतारें बोएँ और प्रति एकड़ 15–20 पीले चिपचिपे ट्रैप लगाएँ।',
      },
      treatment: {
        en: 'Chemical sprays cannot cure the virus once inside the plant; rogue out infected seedlings early. To control the whitefly vector, use Neem oil / 5% NSKE @ 5 ml/L or consult your local Krishi Kendra for approved sprays (such as Diafenthiuron 50% WP @ 1.2 g/L or Acetamiprid 20% SP @ 0.3 g/L, sprayed under leaves in morning hours).',
        mr: 'औषधाने विषाणू बरा होत नाही—सुरुवातीची बाधित रोपे उपटून नष्ट करा. पांढरी माशी नियंत्रणासाठी ५% निंबोळी अर्क (NSKE @ ५ मिली/लिटर) किंवा कृषी केंद्राच्या सल्ल्याने डायफेन्थ्युरॉन ५०% WP @ १.२ ग्रॅम/लिटर किंवा अ‍ॅसिटामिप्रिड २०% SP @ ०.३ ग्रॅम/लिटर सकाळी पानांच्या खालच्या बाजूवर फवारा.',
        hi: 'दवा पौधे के अंदर के वायरस को ठीक नहीं कर सकती—संक्रमित पौधे जल्दी उखाड़ें। सफेद मक्खी नियंत्रण हेतु 5% नीम अर्क (NSKE @ 5 मिली/लीटर) या कृषि केंद्र की सलाह से डायफेनथ्यूरॉन 50% WP @ 1.2 ग्राम/लीटर या एसिटामिप्रिड 20% SP @ 0.3 ग्राम/लीटर का छिड़काव सुबह पत्ती के नीचे करें।',
      },
    },
  },

  // ── Potato ─────────────────────────────────────────────────────────────────
  {
    id: 'potato_early_blight',
    crop: 'potato',
    scientificName: 'Alternaria solani',
    title: { en: 'Potato Early Blight', mr: 'बटाटा लवकर येणारा करपा', hi: 'आलू अगेती झुलसा' },
    aliases: [
      'early blight', 'earlyblight', 'alternaria solani', 'alternaria', 'concentric ring', 'concentric rings',
      'लवकर येणारा करपा', 'लवकर येणाऱ्या करप', 'लवकर करपा', 'अगेती करपा', 'अगेती झुलसा', 'ageti jhulsa', 'ageti karpa',
    ],
    sections: {
      symptoms: {
        en: 'Dark, sunken brown target-like spots with concentric rings appear on older lower leaves, often with yellowing around them.',
        mr: 'जुन्या खालच्या पानांवर वर्तुळाकार कडांचे गडद तपकिरी व खोलगट डाग आणि सभोवती पिवळसरपणा दिसतो.',
        hi: 'पुरानी निचली पत्तियों पर छल्लेदार गहरे भूरे धँसे धब्बे और उनके चारों ओर पीलापन दिखता है।',
      },
      causes: {
        en: 'Caused by the fungus Alternaria solani, which survives on crop residue and is favored by warm, humid weather.',
        mr: 'हा रोग Alternaria solani बुरशीमुळे होतो; ती पिकाच्या अवशेषांवर टिकते आणि उबदार-दमट हवामानात वाढते.',
        hi: 'यह Alternaria solani फफूंद से होता है जो फसल अवशेषों में रहता है और गर्म व नम मौसम में बढ़ता है।',
      },
      prevention: {
        en: 'Use certified disease-free seed potatoes, rotate crops away from potato and tomato, water at the soil line instead of overhead irrigation, and clear old foliage after harvest.',
        mr: 'प्रमाणित रोगमुक्त बियाणे वापरा, बटाटा व टोमॅटो टाळून पीक फेरपालट करा, वरून पाण्याऐवजी मुळाशी सिंचन करा आणि काढणीनंतर अवशेष स्वच्छ करा.',
        hi: 'प्रमाणित रोगमुक्त बीज आलू बोएँ, आलू व टमाटर से फसल चक्र अपनाएँ, ऊपर से सिंचाई के बजाय जड़ों में पानी दें और कटाई के बाद पुरानी पत्तियाँ साफ करें।',
      },
      treatment: {
        en: 'Remove infected lower leaves and maintain plant vigor. Specific fungicide dosages for potato early blight are not specified in our local advisory map—consult your local Krishi Kendra for a locally registered fungicide.',
        mr: 'बाधित खालची पाने काढून टाका. आमच्या स्थानिक सल्ला डेटासेटमध्ये बटाट्यासाठी विशिष्ट बुरशीनाशक मात्रा दिलेली नाही—नोंदणीकृत बुरशीनाशकासाठी स्थानिक कृषी केंद्राचा सल्ला घ्या.',
        hi: 'संक्रमित निचली पत्तियाँ हटाएँ। हमारे स्थानीय डेटासेट में आलू अगेती झुलसा की निश्चित दवा मात्रा दर्ज नहीं है—पंजीकृत फफूंदनाशी के लिए स्थानीय कृषि केंद्र से सलाह लें।',
      },
    },
  },
  {
    id: 'potato_late_blight',
    crop: 'potato',
    scientificName: 'Phytophthora infestans',
    title: { en: 'Potato Late Blight', mr: 'बटाटा उशिरा येणारा करपा', hi: 'आलू पछेती झुलसा' },
    aliases: [
      'late blight', 'lateblight', 'phytophthora infestans', 'phytophthora',
      'उशिरा येणारा करपा', 'उशिरा येणाऱ्या करप', 'उशिरा करपा', 'पछेती करपा', 'पछेती झुलसा', 'pacheti jhulsa', 'pacheti karpa',
    ],
    sections: {
      symptoms: {
        en: 'Large irregular water-soaked leaf patches spread rapidly and turn brown, with white growth beneath leaves in humid weather; tubers may develop brown rot.',
        mr: 'पानांवर मोठ्या आकाराचे पाण्याने भिजलेले अनियमित चट्टे वेगाने तपकिरी होतात, दमट हवामानात पानाखाली पांढरी बुरशी दिसते आणि कंदांना तपकिरी कुज येऊ शकते.',
        hi: 'पत्तियों पर बड़े पानी से भीगे अनियमित धब्बे तेजी से भूरे होते हैं, नमी में पत्ती के नीचे सफेद परत दिखती है और कंदों में भूरी सड़न हो सकती है।',
      },
      causes: {
        en: 'Caused by Phytophthora infestans, thriving in cool, wet weather and spreading from infected seed tubers or volunteer potato plants.',
        mr: 'हा रोग Phytophthora infestans मुळे होतो आणि थंड-ओल्या हवामानात तसेच बाधित बियाणे कंद व स्वयंउगवलेल्या बटाट्यातून पसरतो.',
        hi: 'यह Phytophthora infestans से होता है और ठंडे-गीले मौसम तथा संक्रमित बीज कंद व स्व-उगे आलू पौधों से फैलता है।',
      },
      prevention: {
        en: 'Plant certified disease-free seed, ensure good airflow and drainage, avoid excessive nitrogen, inspect plants frequently in cool wet weather, and destroy volunteer potato plants.',
        mr: 'प्रमाणित बियाणे वापरा, हवा व निचरा चांगला ठेवा, जास्त नत्र टाळा, थंड-ओल्या हवामानात नियमित पाहणी करा आणि स्वयंउगवलेली रोपे नष्ट करा.',
        hi: 'प्रमाणित बीज बोएँ, हवा व जल निकासी अच्छी रखें, अधिक नाइट्रोजन न दें, ठंडे-नम मौसम में नियमित जाँच करें और स्व-उगे आलू नष्ट करें।',
      },
      treatment: {
        en: 'Remove infected plants/foliage promptly to protect tubers. Specific chemical dosages are not specified in our potato advisory map—consult your local Krishi Kendra for a locally approved protective fungicide before or during wet weather.',
        mr: 'कंदांचे संरक्षण करण्यासाठी बाधित पाने/झाडे तात्काळ काढा. आमच्या बटाटा डेटासेटमध्ये विशिष्ट औषध मात्रा दिलेली नाही—ओलसर हवामानापूर्वी स्थानिक कृषी केंद्राकडून प्रमाणित संरक्षक बुरशीनाशकाची माहिती घ्या.',
        hi: 'कंदों को बचाने के लिए संक्रमित पत्तियाँ/पौधे तुरंत हटाएँ। हमारे आलू डेटासेट में निश्चित रासायनिक मात्रा दर्ज नहीं है—गीले मौसम से पहले अनुमोदित संरक्षक फफूंदनाशी के लिए स्थानीय कृषि केंद्र से पूछें।',
      },
    },
  },
  {
    id: 'potato_black_scurf',
    crop: 'potato',
    scientificName: 'Rhizoctonia solani',
    title: { en: 'Potato Black Scurf & Canker', mr: 'बटाटा काळी चट्टे व खोडकुज', hi: 'आलू ब्लैक स्कर्फ / काली रूसी' },
    aliases: [
      'black scurf', 'blackscurf', 'scurf', 'rhizoctonia', 'black crusts', 'sclerotia',
      'काळी चट्टे', 'काळे चट्टे', 'काळ्या चट्ट', 'ब्लैक स्कर्फ', 'काली रूसी',
    ],
    sections: {
      symptoms: {
        en: 'Hard black crusts (sclerotia) resembling soil particles stick firmly to tuber skin; young sprouts develop sunken brown cankers causing uneven/delayed emergence and aerial tubers on leaf axils.',
        mr: 'बटाट्याच्या सालीवर मातीसारखे कडक काळे चट्टे चिकटतात; कोवळ्या कोंबांवर तपकिरी व्रण पडून उगवण उशिरा व असमान होते.',
        hi: 'कंद के छिलके पर मिट्टी जैसे सख्त काले धब्बे चिपकते हैं; अंकुरों पर धँसे भूरे घाव होने से अंकुरण देर व असमान होता है और पत्तियों की बगल में छोटे कंद बनते हैं।',
      },
      causes: {
        en: 'Caused by the soil- and seed-borne fungus Rhizoctonia solani, favored by cold wet soil at planting time and poor drainage.',
        mr: 'हा रोग Rhizoctonia solani या माती व बियाणेजन्य बुरशीमुळे होतो; लागवडीवेळी थंड-ओली जमीन व कमी निचऱ्यात वाढतो.',
        hi: 'यह मिट्टी व बीज-जनित Rhizoctonia solani फफूंद से होता है और बुवाई के समय ठंडी-गीली मिट्टी व खराब जल निकासी में बढ़ता है।',
      },
      prevention: {
        en: 'Sort and discard affected tubers, use only certified disease-free seed tubers, rotate away from potato, and plant in warm, well-aerated ridges rather than deeply buried wet furrows.',
        mr: 'बाधित कंद वेगळे काढून टाका, फक्त प्रमाणित रोगमुक्त बियाणे वापरा, बटाट्याव्यतिरिक्त पिकांची फेरपालट करा आणि थंड सरीऐवजी उबदार व हवेशीर वरंब्यावर लागवड करा.',
        hi: 'प्रभावित कंद अलग करें, केवल प्रमाणित रोगमुक्त बीज उपयोग करें, आलू से फसल चक्र अपनाएँ और ठंडे गड्ढों के बजाय हवादार व गर्म मेड़ों में बुवाई करें।',
      },
      treatment: {
        en: 'As listed in the ShetiMitra seed dataset, treat seed tubers with Trichoderma viride @ 10 g/kg seed before planting, or use a pre-planting tuber dip of Azoxystrobin 23% SC @ 2.5 ml/10 L water after confirming with your local Krishi Kendra.',
        mr: 'शेतीमित्र डेटासेटनुसार लागवडीपूर्वी बियाणे कंदांना ट्रायकोडर्मा व्हिरीडी @ १० ग्रॅम/किलो बियाणे याप्रमाणे बीजप्रक्रिया करा, किंवा स्थानिक कृषी केंद्राच्या सल्ल्याने अझोक्सिस्ट्रोबिन २३% SC @ २.५ मिली/१० लिटर पाण्यात कंद बुडवून लावा.',
        hi: 'शेतीमित्र डेटासेट के अनुसार बुवाई से पहले बीज कंदों का ट्राइकोडर्मा विरिडी @ 10 ग्राम/किग्रा बीज से उपचार करें, या स्थानीय कृषि केंद्र की सलाह से एज़ोक्सीस्ट्रोबिन 23% SC @ 2.5 मिली/10 लीटर पानी में डुबोकर उपचार करें।',
      },
    },
  },

  // ── Cotton ─────────────────────────────────────────────────────────────────
  {
    id: 'cotton_bacterial_blight',
    crop: 'cotton',
    scientificName: 'Xanthomonas citri pv. malvacearum',
    title: { en: 'Cotton Bacterial Blight', mr: 'कापूस जीवाणूजन्य करपा', hi: 'कपास जीवाणु झुलसा' },
    aliases: ['bacterial blight', 'angular leaf spot', 'blackarm', 'जीवाणू करपा', 'जीवाणु झुलसा', 'कोनीय धब्बा'],
    sections: {
      symptoms: {
        en: 'Angular, water-soaked leaf spots that darken over time; stems or bolls can also develop dark lesions.',
        mr: 'पानांवर कोनीय व पाण्याने भिजलेले ठिपके पडून ते नंतर गडद होतात; फांद्या व बोंडांवरही डाग दिसू शकतात.',
        hi: 'पत्तियों पर कोणीय व पानी से भीगे धब्बे बनते हैं जो बाद में गहरे हो जाते हैं; तने व टिंडों पर भी घाव हो सकते हैं।',
      },
      causes: {
        en: 'Caused by bacteria carried on infected seed and spread by rain splash or field work among wet plants.',
        mr: 'हे जीवाणू बाधित बियाण्याद्वारे येतात आणि पावसाचे शिंतोडे किंवा ओल्या पिकात काम केल्याने पसरतात.',
        hi: 'यह जीवाणु संक्रमित बीज से आता है और बारिश की छींट या गीली फसल में काम करने से फैलता है।',
      },
      prevention: {
        en: 'Plant clean certified seed, rotate crops, and avoid handling or working in the field when cotton plants are wet.',
        mr: 'स्वच्छ प्रमाणित बियाणे वापरा, पीक फेरपालट करा आणि कापूस ओला असताना शेतात काम करणे टाळा.',
        hi: 'स्वच्छ प्रमाणित बीज बोएँ, फसल चक्र अपनाएँ और पौधे गीले होने पर खेत में काम करने से बचें।',
      },
      treatment: {
        en: 'Remove infected crop residue after picking. Specific chemical dosages are not listed in our cotton dataset—consult your local Krishi Kendra / extension service for approved management options.',
        mr: 'वेचणीनंतर बाधित पिकाचे अवशेष काढून नष्ट करा. आमच्या कापूस डेटासेटमध्ये विशिष्ट औषध मात्रा दिलेली नाही—प्रमाणित व्यवस्थापनासाठी स्थानिक कृषी केंद्राचा सल्ला घ्या.',
        hi: 'तुड़ाई के बाद संक्रमित अवशेष हटाएँ। हमारे कपास डेटासेट में निश्चित दवा मात्रा दर्ज नहीं है—अनुमोदित प्रबंधन के लिए स्थानीय कृषि केंद्र से सलाह लें।',
      },
    },
  },
  {
    id: 'cotton_leaf_curl',
    crop: 'cotton',
    scientificName: 'Cotton leaf curl virus complex (CLCuD)',
    title: { en: 'Cotton Leaf Curl Disease', mr: 'कापूस चुरडा-मुरडा रोग', hi: 'कपास पत्ती मरोड़ रोग' },
    aliases: ['leaf curl', 'cotton leaf curl', 'curl', 'clcud', 'vein swelling', 'चुरडा', 'मुरडा', 'चुरडा-मुरडा', 'पत्ती मरोड़', 'पर्ण कुंचन'],
    sections: {
      symptoms: {
        en: 'Leaves curl and thicken, with vein swelling on the underside and reduced/stunted plant growth.',
        mr: 'पाने वाकडी व जाड होतात, पानांच्या शिरा फुगतात आणि झाडाची वाढ खुंटते.',
        hi: 'पत्तियाँ मुड़कर मोटी हो जाती हैं, नसें फूलती हैं और पौधे की बढ़वार रुक जाती है।',
      },
      causes: {
        en: 'Caused by a virus complex transmitted by whiteflies.',
        mr: 'हा विषाणूजन्य रोग पांढऱ्या माशीद्वारे पसरतो.',
        hi: 'यह वायरस जटिल सफेद मक्खी के माध्यम से फैलता है।',
      },
      prevention: {
        en: 'Use locally recommended tolerant varieties and monitor whiteflies from early crop growth.',
        mr: 'स्थानिक शिफारसीनुसार सहनशील वाण वापरा आणि पिकाच्या सुरुवातीपासून पांढऱ्या माशीवर लक्ष ठेवा.',
        hi: 'स्थानीय अनुशंसित सहनशील किस्में बोएँ और शुरुआती अवस्था से सफेद मक्खी की निगरानी करें।',
      },
      treatment: {
        en: 'Chemical sprays cannot cure the virus itself—remove severely affected plants early and consult your local Krishi Kendra for locally approved whitefly vector control.',
        mr: 'औषधाने विषाणू बरा होत नाही—तीव्र बाधित झाडे लवकर काढून नष्ट करा आणि पांढरी माशी नियंत्रणासाठी स्थानिक कृषी केंद्राचा सल्ला घ्या.',
        hi: 'दवा वायरस को ठीक नहीं कर सकती—गंभीर प्रभावित पौधे जल्दी हटाएँ और सफेद मक्खी वेक्टर नियंत्रण के लिए कृषि केंद्र से सलाह लें।',
      },
    },
  },
  {
    id: 'cotton_pink_bollworm',
    crop: 'cotton',
    scientificName: 'Pectinophora gossypiella',
    title: { en: 'Cotton Pink Bollworm', mr: 'कापूस गुलाबी बोंडअळी', hi: 'कपास गुलाबी सुंडी' },
    aliases: ['pink bollworm', 'bollworm', 'pectinophora', 'rosetted flower', 'rosetted flowers', 'गुलाबी बोंडअळी', 'बोंडअळी', 'गुलाबी सुंडी', 'सुंडी', 'bondali', 'bond ali'],
    sections: {
      symptoms: {
        en: 'Rosetted flowers (petals twisted into a closed dome), tiny sealed entry holes on young green bolls, internal seed/lint staining, and premature boll dropping.',
        mr: 'फुले डोमकळीसारखी (rosetted) बंद दिसतात, कोवळ्या हिरव्या बोंडांवर बारीक बंद झालेली छिद्रे, आतील बिया व रुई खराब होणे आणि बोंडे अकाली गळणे.',
        hi: 'फूल गुलाब की कली जैसे बंद (rosetted) दिखते हैं, हरे टिंडों पर बारीक छेद, अंदर बीज व रेशे पर दाग और समय से पहले टिंडे गिरते हैं।',
      },
      causes: {
        en: 'Caused by the lepidopteran insect pest Pectinophora gossypiella, especially active during boll formation in warm humid climates and perpetuated by ratooning or leftover stalks.',
        mr: 'ही Pectinophora gossypiella अळीमुळे होते; बोंडे धरण्याच्या अवस्थेत उष्ण-दमट हवामानात तसेच खोडवा/फरदड घेतल्यास प्रादुर्भाव वाढतो.',
        hi: 'यह Pectinophora gossypiella कीट से होता है जो टिंडे बनने की अवस्था में गर्म-नम मौसम में और पेड़ी रखने या पुराने डंठल छोड़ने से बढ़ता है।',
      },
      prevention: {
        en: 'Install 5 pheromone traps per acre at 45 days after sowing for ETL monitoring, destroy crop residue after picking, avoid ratooning cotton, and release Trichogramma bactrae egg cards @ 60,000 eggs/acre.',
        mr: 'पेरणीनंतर ४५ दिवसांनी एकरी ५ कामगंध सापळे लावा, वेचणीनंतर पिकाचे अवशेष नष्ट करा, फरदड घेऊ नका आणि ट्रायकोग्रामा बॅक्ट्री अंडी कार्ड @ ६०,००० अंडी/एकर सोडा.',
        hi: 'बुवाई के 45 दिन बाद प्रति एकड़ 5 फेरोमोन ट्रैप लगाएँ, कटाई के बाद अवशेष नष्ट करें, पेड़ी न लें और ट्राइकोग्रामा बैक्ट्री कार्ड @ 60,000 अंडे/एकड़ छोड़ें।',
      },
      treatment: {
        en: 'As listed in the ShetiMitra seed dataset, only if the Economic Threshold Level (8 moths/trap/day for 3 consecutive days) is exceeded, consult your local Krishi Kendra to spray Chlorantraniliprole 18.5% SC @ 0.3 ml/L or Emamectin Benzoate 5% SG @ 0.4 g/L.',
        mr: 'शेतीमित्र डेटासेटनुसार आर्थिक नुकसान पातळी (सलग ३ दिवस ८ पतंग/सापळा/दिवस) ओलांडल्यासच स्थानिक कृषी केंद्राच्या सल्ल्याने क्लोरॅन्ट्रॅनिलीप्रोल १८.५% SC @ ०.३ मिली/लिटर किंवा इमामेक्टिन बेंझोएट ५% SG @ ०.४ ग्रॅम/लिटर फवारा.',
        hi: 'शेतीमित्र डेटासेट के अनुसार आर्थिक क्षति स्तर (लगातार 3 दिन 8 पतंगे/ट्रैप/दिन) पार होने पर ही स्थानीय कृषि केंद्र की सलाह से क्लोरेंट्रानिलिप्रोल 18.5% SC @ 0.3 मिली/लीटर या इमामेक्टिन बेंजोएट 5% SG @ 0.4 ग्राम/लीटर का छिड़काव करें।',
      },
    },
  },

  // ── Chilli ─────────────────────────────────────────────────────────────────
  {
    id: 'chilli_anthracnose',
    crop: 'chilli',
    scientificName: 'Colletotrichum spp.',
    title: { en: 'Chilli Anthracnose', mr: 'मिरची फळकुज / अँथ्रॅकनोज', hi: 'मिर्च एन्थ्रेक्नोज / फल सड़न' },
    aliases: ['anthracnose', 'fruit rot', 'dieback', 'sunken dark lesions', 'एन्थ्रेक्नोज', 'फल सड़न', 'फळकुज', 'फांदी वाळणे'],
    sections: {
      symptoms: {
        en: 'Sunken dark lesions form on ripe fruits and stems can show dieback.',
        mr: 'पिकलेल्या मिरच्यांवर खोलगट गडद डाग पडतात आणि फांद्या वरून खाली वाळू शकतात.',
        hi: 'पके फलों पर धँसे हुए गहरे धब्बे बनते हैं और टहनियाँ ऊपर से नीचे सूख सकती हैं।',
      },
      causes: {
        en: 'Fungal spores spread through infected seed, diseased plant material, and splashing rain.',
        mr: 'बुरशीचे बीजाणू बाधित बियाणे, रोगट पिकाचे अवशेष आणि पावसाच्या शिंतोड्यांद्वारे पसरतात.',
        hi: 'फफूंद के बीजाणु संक्रमित बीज, रोगग्रस्त पौध सामग्री और बारिश की छींट से फैलते हैं।',
      },
      prevention: {
        en: 'Use clean seed, rotate crops, and promptly remove infected fruits.',
        mr: 'स्वच्छ बियाणे वापरा, पीक फेरपालट करा आणि बाधित मिरच्या तात्काळ काढून टाका.',
        hi: 'स्वच्छ बीज बोएँ, फसल चक्र अपनाएँ और संक्रमित फल तुरंत हटाएँ।',
      },
      treatment: {
        en: 'Remove and destroy affected fruit. Specific chemical dosages are not listed in our Chilli guide—consult your local Krishi Kendra for a registered fungicide if needed.',
        mr: 'बाधित फळे काढून नष्ट करा. आमच्या मिरची मार्गदर्शकात विशिष्ट औषध मात्रा दिलेली नाही—गरज असल्यास नोंदणीकृत बुरशीनाशकासाठी स्थानिक कृषी केंद्राचा सल्ला घ्या.',
        hi: 'प्रभावित फल तोड़कर नष्ट करें। हमारी मिर्च गाइड में निश्चित दवा मात्रा दर्ज नहीं है—जरूरत होने पर पंजीकृत फफूंदनाशी के लिए स्थानीय कृषि केंद्र से पूछें।',
      },
    },
  },
  {
    id: 'chilli_powdery_mildew',
    crop: 'chilli',
    scientificName: 'Leveillula taurica',
    title: { en: 'Chilli Powdery Mildew', mr: 'मिरची भुरी रोग', hi: 'मिर्च चूर्णिल आसिता' },
    aliases: ['powdery mildew', 'mildew', 'white powdery', 'भुरी', 'भूरी', 'चूर्णिल आसिता', 'पाउडरी मिल्ड्यू', 'bhuri'],
    sections: {
      symptoms: {
        en: 'White powdery patches develop on leaves, which may turn yellow and fall prematurely.',
        mr: 'पानांवर पांढरी भुकटीसारखी बुरशी दिसते, ज्यामुळे पाने पिवळी पडून गळू शकतात.',
        hi: 'पत्तियों पर सफेद पाउडर जैसे धब्बे बनते हैं, जिससे पत्तियाँ पीली पड़कर गिर सकती हैं।',
      },
      causes: {
        en: 'A fungus that spreads in warm conditions with crowded, poorly ventilated foliage.',
        mr: 'उबदार हवामानात दाट व हवा खेळती नसलेल्या पिकात ही बुरशी वेगाने पसरते.',
        hi: 'यह फफूंद गर्म मौसम में घनी व कम हवादार फसल में तेजी से फैलती है।',
      },
      prevention: {
        en: 'Space chilli plants well to improve airflow and remove heavily affected leaves early.',
        mr: 'हवा खेळती राहण्यासाठी मिरचीच्या रोपांत योग्य अंतर ठेवा आणि जास्त बाधित पाने लवकर काढा.',
        hi: 'हवा के प्रवाह के लिए पौधों के बीच उचित दूरी रखें और अधिक प्रभावित पत्तियाँ हटाएँ।',
      },
      treatment: {
        en: 'Improve airflow and confirm the disease before choosing a locally approved treatment. Consult your local Krishi Kendra as our dataset does not specify a fixed dosage.',
        mr: 'हवा खेळती ठेवा व रोगाची खात्री करूनच उपाय निवडा. आमच्या डेटासेटमध्ये निश्चित औषध मात्रा नसल्याने स्थानिक कृषी केंद्राचा सल्ला घ्या.',
        hi: 'हवा का प्रवाह बढ़ाएँ और रोग की पुष्टि के बाद ही स्थानीय रूप से अनुमोदित उपचार चुनें; निश्चित मात्रा हेतु कृषि केंद्र से सलाह लें।',
      },
    },
  },
  {
    id: 'chilli_leaf_curl',
    crop: 'chilli',
    scientificName: 'Chilli leaf curl virus complex',
    title: { en: 'Chilli Leaf Curl', mr: 'मिरची चुरडा-मुरडा', hi: 'मिर्च पत्ती मरोड़' },
    aliases: ['leaf curl', 'leafcurl', 'curl virus', 'curl', 'चुरडा', 'मुरडा', 'चुरडा-मुरडा', 'पत्ती मरोड़', 'पर्ण कुंचन', 'churda', 'murda'],
    sections: {
      symptoms: {
        en: 'Leaves curl, thicken, or become misshapen, and plants may remain small/stunted.',
        mr: 'पाने वाकडी होतात, जाड व विद्रूप दिसतात आणि रोपांची वाढ खुंटते.',
        hi: 'पत्तियाँ मुड़कर मोटी या विकृत हो जाती हैं और पौधे छोटे रह जाते हैं।',
      },
      causes: {
        en: 'Often linked to whitefly-transmitted viruses (though thrips or mites can cause similar curling).',
        mr: 'हा रोग बहुधा पांढऱ्या माशीमुळे पसरणाऱ्या विषाणूंशी संबंधित असतो (फुलकिडे किंवा कोळीमुळेही अशी लक्षणे दिसू शकतात).',
        hi: 'यह अक्सर सफेद मक्खी से फैलने वाले वायरस से जुड़ा होता है (हालांकि थ्रिप्स व माइट्स से भी मिलते-जुलते लक्षण हो सकते हैं)।',
      },
      prevention: {
        en: 'Use healthy seedlings and monitor for whiteflies/sucking pests early.',
        mr: 'निरोगी रोपे वापरा आणि सुरुवातीपासून पांढरी माशी व रस शोषक किडींवर लक्ष ठेवा.',
        hi: 'स्वस्थ पौध लगाएँ और शुरुआती अवस्था से सफेद मक्खी व रस चूसने वाले कीटों की निगरानी करें।',
      },
      treatment: {
        en: 'Remove confirmed viral plants early and seek local Krishi Kendra advice on vector management. No chemical dose is specified in our Chilli guide.',
        mr: 'विषाणूबाधित खात्रीशीर रोपे लवकर काढून टाका आणि कीड व्यवस्थापनासाठी स्थानिक कृषी केंद्राचा सल्ला घ्या.',
        hi: 'पुष्ट विषाणु-ग्रस्त पौधे जल्दी हटाएँ और वेक्टर प्रबंधन हेतु स्थानीय कृषि केंद्र से सलाह लें।',
      },
    },
  },

  // ── Brinjal ────────────────────────────────────────────────────────────────
  {
    id: 'brinjal_phomopsis_blight',
    crop: 'brinjal',
    scientificName: 'Phomopsis vexans',
    title: { en: 'Brinjal Phomopsis Blight', mr: 'वांगी फोमोप्सिस करपा', hi: 'बैंगन फोमोप्सिस झुलसा' },
    aliases: ['phomopsis', 'phomopsis blight', 'फोमोप्सिस'],
    sections: {
      symptoms: {
        en: 'Leaves show brown spots, stems may develop cankers, and fruit may develop soft, sunken rot.',
        mr: 'पानांवर तपकिरी डाग पडतात, खोडावर व्रण येतात आणि फळांवर मऊ खोलगट कुज होते.',
        hi: 'पत्तियों पर भूरे धब्बे, तने पर घाव और फलों में नरम, धँसी हुई सड़न दिखती है।',
      },
      causes: {
        en: 'A fungus (Phomopsis vexans) that may be carried in seed and survive in infected plant debris.',
        mr: 'ही बुरशी बियाण्यातून येऊ शकते आणि बाधित पिकाच्या अवशेषांत टिकून राहते.',
        hi: 'यह फफूंद बीज से आ सकती है और संक्रमित पौध अवशेषों में जीवित रहती है।',
      },
      prevention: {
        en: 'Use healthy seed, rotate crops, and remove affected plant material.',
        mr: 'निरोगी बियाणे वापरा, पीक फेरपालट करा आणि बाधित रोपांचे भाग काढून टाका.',
        hi: 'स्वस्थ बीज बोएँ, फसल चक्र अपनाएँ और प्रभावित पौध सामग्री हटाएँ।',
      },
      treatment: {
        en: 'Harvest and discard infected fruit away from the field and ask a local Krishi Kendra about registered control options.',
        mr: 'बाधित फळे तोडून शेताबाहेर नष्ट करा आणि नोंदणीकृत उपायांसाठी स्थानिक कृषी केंद्राचा सल्ला घ्या.',
        hi: 'संक्रमित फल तोड़कर नष्ट करें और पंजीकृत नियंत्रण उपायों के लिए स्थानीय कृषि केंद्र से पूछें।',
      },
    },
  },
  {
    id: 'brinjal_bacterial_wilt',
    crop: 'brinjal',
    scientificName: 'Ralstonia solanacearum',
    title: { en: 'Brinjal Bacterial Wilt', mr: 'वांगी मर रोग', hi: 'बैंगन जीवाणु मुरझान / उकठा' },
    aliases: ['bacterial wilt', 'wilt', 'मर रोग', 'मर', 'जीवाणु मुरझान', 'उकठा', 'uktha'],
    sections: {
      symptoms: {
        en: 'Plants wilt suddenly, often while leaves remain green, and vascular tissue inside cut stems turns brown.',
        mr: 'पाने हिरवी असतानाच झाड अचानक कोमेजते आणि कापलेल्या खोडाचा आतील भाग तपकिरी दिसतो.',
        hi: 'पत्तियाँ हरी रहते हुए ही पौधा अचानक मुरझा जाता है और कटे तने के अंदर की नसें भूरी हो जाती हैं।',
      },
      causes: {
        en: 'Soil-borne bacteria that enter through roots and persist in infested soil.',
        mr: 'मातीतील जीवाणू मुळांवाटे प्रवेश करतात आणि बाधित जमिनीत दीर्घकाळ टिकतात.',
        hi: 'मिट्टी में रहने वाले जीवाणु जड़ों से प्रवेश करते हैं और संक्रमित मिट्टी में बने रहते हैं।',
      },
      prevention: {
        en: 'Use clean transplants, rotate crops, and avoid moving contaminated soil or water between plots.',
        mr: 'निरोगी रोपे वापरा, पीक फेरपालट करा आणि बाधित माती इतर शेतात नेऊ नका.',
        hi: 'स्वस्थ पौध लगाएँ, फसल चक्र अपनाएँ और संक्रमित मिट्टी को दूसरे खेत में न ले जाएँ।',
      },
      treatment: {
        en: 'Remove wilted plants with their roots and seek local Krishi Kendra guidance before replanting; chemical sprays do not cure soil-borne bacterial wilt.',
        mr: 'कोमेजलेली झाडे मुळासकट काढून नष्ट करा आणि पुनर्लागवडीपूर्वी कृषी केंद्राचा सल्ला घ्या.',
        hi: 'मुरझाए पौधे जड़ों सहित उखाड़ें और दोबारा रोपाई से पहले स्थानीय कृषि केंद्र से सलाह लें।',
      },
    },
  },
  {
    id: 'brinjal_little_leaf',
    crop: 'brinjal',
    scientificName: 'Phytoplasma',
    title: { en: 'Brinjal Little Leaf', mr: 'वांगी लहान पान रोग', hi: 'बैंगन छोटी पत्ती रोग' },
    aliases: ['little leaf', 'लहान पान', 'छोटी पत्ती', 'बौनी पत्ती'],
    sections: {
      symptoms: {
        en: 'Leaves become tiny and pale, shoots bunch together, and plants produce few or no fruits.',
        mr: 'पाने खूप लहान व फिकट होतात, फांद्यांचा गुच्छ होतो आणि झाडाला फारच कमी फळे लागतात.',
        hi: 'पत्तियाँ बहुत छोटी व पीली हो जाती हैं, टहनियाँ गुच्छे बनाती हैं और फल बहुत कम लगते हैं।',
      },
      causes: {
        en: 'Caused by a phytoplasma spread by leafhoppers.',
        mr: 'हा फायटोप्लाझ्मा रोग तुडतुड्यांमुळे (leafhoppers) पसरतो.',
        hi: 'यह फाइटोप्लाज्मा रोग लीफहॉपर कीट के माध्यम से फैलता है।',
      },
      prevention: {
        en: 'Use healthy seedlings and monitor leafhopper populations early.',
        mr: 'निरोगी रोपे वापरा आणि सुरुवातीपासून तुडतुड्यांच्या संख्येवर लक्ष ठेवा.',
        hi: 'स्वस्थ पौध लगाएँ और लीफहॉपर की संख्या की नियमित निगरानी करें।',
      },
      treatment: {
        en: 'Remove affected plants promptly and consult local extension advice on leafhopper vector management.',
        mr: 'बाधित झाडे तात्काळ काढून टाका आणि तुडतुडे व्यवस्थापनासाठी स्थानिक कृषी केंद्राचा सल्ला घ्या.',
        hi: 'प्रभावित पौधे तुरंत हटाएँ और वेक्टर प्रबंधन के लिए स्थानीय कृषि केंद्र से सलाह लें।',
      },
    },
  },

  // ── Paddy / Rice ───────────────────────────────────────────────────────────
  {
    id: 'rice_blast',
    crop: 'rice',
    scientificName: 'Magnaporthe oryzae',
    title: { en: 'Rice Blast', mr: 'भात करपा / ब्लास्ट', hi: 'धान झोंका / ब्लास्ट' },
    aliases: ['rice blast', 'blast', 'neck blast', 'leaf blast', 'ब्लास्ट', 'झोंका', 'करपा', 'करप', 'blight', 'karpa'],
    sections: {
      symptoms: {
        en: 'Spindle-shaped leaf spots have gray centers and dark borders; neck infection can affect panicles.',
        mr: 'पानांवर डोळ्याच्या आकाराचे राखाडी मध्य व गडद कडांचे ठिपके दिसतात; लोंबीच्या मानेवरही प्रादुर्भाव होऊ शकतो.',
        hi: 'पत्तियों पर तकुए (आँख) के आकार के धब्बे दिखते हैं जिनका केंद्र भूरा व किनारे गहरे होते हैं; गर्दन संक्रमण से बाली प्रभावित होती है।',
      },
      causes: {
        en: 'A fungus (Magnaporthe oryzae) favored by humid weather, susceptible varieties, and excess nitrogen.',
        mr: 'हा बुरशीजन्य रोग दमट हवामान, संवेदनशील वाण व अतिरिक्त नत्र खतामुळे वाढतो.',
        hi: 'यह फफूंद नमी वाले मौसम, संवेदनशील किस्मों और अधिक नाइट्रोजन खाद के कारण तेजी से फैलती है।',
      },
      prevention: {
        en: 'Use resistant varieties where available and apply balanced fertilizer avoiding excess nitrogen.',
        mr: 'उपलब्ध असल्यास रोगप्रतिकारक वाण वापरा आणि जास्त नत्र खत टाळून संतुलित पोषण द्या.',
        hi: 'उपलब्ध होने पर प्रतिरोधी किस्में बोएँ और अधिक नाइट्रोजन से बचते हुए संतुलित खाद दें।',
      },
      treatment: {
        en: 'Remove infected residue and follow local rice extension / Krishi Kendra recommendations for approved control.',
        mr: 'बाधित पिकाचे अवशेष काढून टाका आणि स्थानिक कृषी केंद्राच्या शिफारसींनुसार उपाय करा.',
        hi: 'संक्रमित अवशेष हटाएँ और अनुमोदित नियंत्रण के लिए स्थानीय कृषि केंद्र की धान सलाह का पालन करें।',
      },
    },
  },
  {
    id: 'rice_bacterial_leaf_blight',
    crop: 'rice',
    scientificName: 'Xanthomonas oryzae pv. oryzae',
    title: { en: 'Rice Bacterial Leaf Blight', mr: 'भात जीवाणूजन्य पर्ण करपा', hi: 'धान जीवाणु पत्ती झुलसा' },
    aliases: ['bacterial leaf blight', 'bacterial blight', 'blb', 'yellow streaks', 'जीवाणू पर्ण करपा', 'जीवाणु झुलसा', 'पत्ती झुलसा'],
    sections: {
      symptoms: {
        en: 'Water-soaked yellow streaks begin at leaf tips and may spread along leaf edges.',
        mr: 'पानांच्या टोकापासून पाण्याने भिजलेल्या पिवळ्या रेषा सुरू होऊन पानांच्या कडांवर पसरतात.',
        hi: 'पत्तियों के सिरों से पानी से भीगी पीली धारियाँ शुरू होकर किनारों तक फैलती हैं।',
      },
      causes: {
        en: 'Bacteria spread through irrigation water, infected seed, and crop debris.',
        mr: 'हे जीवाणू शेतातील पाणी, बाधित बियाणे आणि पिकाच्या अवशेषांमार्फत पसरतात.',
        hi: 'यह जीवाणु सिंचाई के पानी, संक्रमित बीज और फसल अवशेषों से फैलता है।',
      },
      prevention: {
        en: 'Use clean seed, avoid excessive nitrogen, and keep field water channels properly managed so runoff does not spread from infected plots.',
        mr: 'स्वच्छ बियाणे वापरा, जास्त नत्र खत टाळा आणि बाधित वाफ्यातून पाणी निरोगी वाफ्यात जाऊ देऊ नका.',
        hi: 'स्वच्छ बीज बोएँ, अधिक नाइट्रोजन न दें और जल नालियों का सही प्रबंधन करें ताकि संक्रमित खेत का पानी दूसरे खेत में न जाए।',
      },
      treatment: {
        en: 'Remove infected residue and seek local Krishi Kendra guidance; avoid unverified chemical sprays.',
        mr: 'बाधित अवशेष काढून टाका आणि स्थानिक कृषी केंद्राचा सल्ला घ्या; अप्रमाणित फवारण्या टाळा.',
        hi: 'संक्रमित अवशेष हटाएँ और स्थानीय कृषि केंद्र से सलाह लें; बिना पुष्टि के अनजान छिड़काव न करें।',
      },
    },
  },
  {
    id: 'rice_sheath_blight',
    crop: 'rice',
    scientificName: 'Rhizoctonia solani',
    title: { en: 'Rice Sheath Blight', mr: 'भात पर्णकोष करपा', hi: 'धान शीथ ब्लाइट' },
    aliases: ['sheath blight', 'पर्णकोष करपा', 'शीथ ब्लाइट', 'आवरण झुलसा'],
    sections: {
      symptoms: {
        en: 'Oval green-gray lesions appear near the waterline and can spread upward along leaf sheaths.',
        mr: 'पाण्याच्या पातळीवर पर्णकोषावर अंडाकृती हिरवट-राखाडी ठिपके येऊन वरच्या बाजूला पसरतात.',
        hi: 'जल स्तर के पास पत्ती के आवरण पर अंडाकार हरे-भूरे धब्बे बनते हैं जो ऊपर फैल सकते हैं।',
      },
      causes: {
        en: 'A soil-borne fungus that spreads in dense, humid crop canopies.',
        mr: 'ही मातीजन्य बुरशी दाट व दमट पिकात वेगाने पसरते.',
        hi: 'यह मिट्टी-जनित फफूंद घनी व नमी वाली फसल में तेजी से फैलती है।',
      },
      prevention: {
        en: 'Maintain suitable plant spacing and balanced nitrogen, and remove straw from affected fields.',
        mr: 'योग्य रोपण अंतर व संतुलित नत्र ठेवा आणि बाधित शेतातील पेंढा काढून टाका.',
        hi: 'उचित रोपाई दूरी व संतुलित नाइट्रोजन रखें और प्रभावित खेत से पुआल हटाएँ।',
      },
      treatment: {
        en: 'Improve canopy airflow where possible and follow region-specific Krishi Kendra extension guidance.',
        mr: 'शक्य तिथे पिकात हवा खेळती ठेवा आणि प्रादेशिक कृषी केंद्राच्या सल्ल्याने व्यवस्थापन करा.',
        hi: 'यथासंभव फसल में हवा का प्रवाह बढ़ाएँ और स्थानीय कृषि केंद्र की सलाह का पालन करें।',
      },
    },
  },

  // ── Onion ──────────────────────────────────────────────────────────────────
  {
    id: 'onion_purple_blotch',
    crop: 'onion',
    scientificName: 'Alternaria porri',
    title: { en: 'Onion Purple Blotch', mr: 'कांदा जांभळा करपा', hi: 'प्याज जामुनी धब्बा' },
    aliases: ['purple blotch', 'alternaria porri', 'जांभळा करपा', 'जांभळ्या करप', 'जामुनी धब्बा', 'बैंगनी धब्बा', 'करपा', 'करप', 'blight'],
    sections: {
      symptoms: {
        en: 'Leaves develop small water-soaked spots that turn purple-brown with yellow edges.',
        mr: 'पातीवर लहान पाण्याने भिजलेले ठिपके येतात व पुढे पिवळ्या कडांचे जांभळट-तपकिरी होतात.',
        hi: 'पत्तियों पर छोटे पानी से भीगे धब्बे बनते हैं जो पीले किनारों के साथ बैंगनी-भूरे हो जाते हैं।',
      },
      causes: {
        en: 'A fungus (Alternaria porri) spread by infected debris and prolonged leaf wetness.',
        mr: 'ही बुरशी बाधित अवशेष व जास्त वेळ पानांवर ओलावा राहिल्यामुळे पसरते.',
        hi: 'यह फफूंद संक्रमित अवशेष और पत्तियों पर लंबे समय तक नमी रहने से फैलती है।',
      },
      prevention: {
        en: 'Rotate crops, remove debris, and irrigate early in the day so leaves dry quickly.',
        mr: 'पीक फेरपालट करा, अवशेष स्वच्छ करा आणि सकाळी सिंचन करा जेणेकरून पाती लवकर सुकतील.',
        hi: 'फसल चक्र अपनाएँ, अवशेष हटाएँ और सुबह सिंचाई करें ताकि पत्तियाँ जल्दी सूखें।',
      },
      treatment: {
        en: 'Remove infected foliage and consult local Krishi Kendra guidance for approved plant protection; our dataset does not specify a fixed dosage.',
        mr: 'बाधित पाती काढून टाका आणि प्रमाणित संरक्षणासाठी स्थानिक कृषी केंद्राचा सल्ला घ्या.',
        hi: 'संक्रमित पत्तियाँ हटाएँ और अनुमोदित सुरक्षा के लिए स्थानीय कृषि केंद्र से सलाह लें।',
      },
    },
  },
  {
    id: 'onion_downy_mildew',
    crop: 'onion',
    scientificName: 'Peronospora destructor',
    title: { en: 'Onion Downy Mildew', mr: 'कांदा केवडा रोग', hi: 'प्याज डाउनी मिल्ड्यू' },
    aliases: ['downy mildew', 'केवडा', 'केवड', 'डाउनी मिल्ड्यू', 'तुलासिता', 'kevda'],
    sections: {
      symptoms: {
        en: 'Pale elongated patches appear; leaves may bend and develop a gray-violet coating.',
        mr: 'पातीवर फिकट लांबट चट्टे दिसतात; पाती वाकतात व त्यावर राखाडी-जांभळट थर येतो.',
        hi: 'पत्तियों पर हल्के लंबे धब्बे दिखते हैं; पत्तियाँ झुक सकती हैं और उन पर भूरे-बैंगनी रंग की परत बनती है।',
      },
      causes: {
        en: 'A pathogen favored by cool, humid nights and dense foliage.',
        mr: 'थंड, दमट रात्री व दाट पिकात हा रोग वेगाने वाढतो.',
        hi: 'यह रोग ठंडी, नम रातों और घनी पत्तियों वाली फसल में तेजी से बढ़ता है।',
      },
      prevention: {
        en: 'Use well-spaced rows, rotate crops, and avoid excess irrigation.',
        mr: 'ओळींमध्ये पुरेसे अंतर ठेवा, पीक फेरपालट करा आणि जास्त पाणी देणे टाळा.',
        hi: 'कतारों में उचित दूरी रखें, फसल चक्र अपनाएँ और अधिक सिंचाई से बचें।',
      },
      treatment: {
        en: 'Remove affected plants and seek local Krishi Kendra extension advice for suitable control.',
        mr: 'बाधित रोपे काढून टाका आणि योग्य नियंत्रणासाठी स्थानिक कृषी केंद्राचा सल्ला घ्या.',
        hi: 'प्रभावित पौधे हटाएँ और उपयुक्त नियंत्रण हेतु स्थानीय कृषि केंद्र से सलाह लें।',
      },
    },
  },
  {
    id: 'onion_basal_rot',
    crop: 'onion',
    scientificName: 'Fusarium oxysporum f. sp. cepae',
    title: { en: 'Onion Basal Rot', mr: 'कांदा मुळकुज', hi: 'प्याज कंद सड़न' },
    aliases: ['basal rot', 'fusarium basal rot', 'मुळकुज', 'कंद सड़न', 'जड़ सड़न'],
    sections: {
      symptoms: {
        en: 'Leaf tips yellow and die back; roots and the bulb base become brown and soft.',
        mr: 'पातीचे शेंडे पिवळे पडून वाळतात; मुळे व कांद्याचा तळ तपकिरी होऊन मऊ सडतो.',
        hi: 'पत्तियों के सिरे पीले पड़कर सूखते हैं; जड़ें और बल्ब का निचला भाग भूरा होकर नरम सड़ने लगता है।',
      },
      causes: {
        en: 'A soil-borne fungus that enters through roots or mechanical wounds.',
        mr: 'ही मातीजन्य बुरशी मुळांवाटे किंवा कांद्याला झालेल्या जखमांतून प्रवेश करते.',
        hi: 'यह मिट्टी-जनित फफूंद जड़ों या बल्ब की चोटों से अंदर प्रवेश करती है।',
      },
      prevention: {
        en: 'Use healthy planting material and avoid injuring bulbs during weeding or harvest.',
        mr: 'निरोगी रोपे वापरा आणि खुरपणी किंवा काढणीवेळी कांद्याला इजा होऊ देऊ नका.',
        hi: 'स्वस्थ पौध लगाएँ और निराई या कटाई के समय बल्ब को चोट न लगने दें।',
      },
      treatment: {
        en: 'Remove rotted bulbs and avoid replanting onions in affected soil immediately; consult your local Krishi Kendra for rotation guidance.',
        mr: 'सडलेले कांदे काढून नष्ट करा आणि बाधित मातीत लगेच पुन्हा कांदा लावू नका.',
        hi: 'सड़े हुए बल्ब हटाएँ और प्रभावित खेत में तुरंत दोबारा प्याज न लगाएँ; सलाह हेतु कृषि केंद्र से मिलें।',
      },
    },
  },

  // ── Wheat ──────────────────────────────────────────────────────────────────
  {
    id: 'wheat_leaf_rust',
    crop: 'wheat',
    scientificName: 'Puccinia triticina',
    title: { en: 'Wheat Leaf Rust', mr: 'गहू तांबेरा रोग', hi: 'गेहूं पर्ण गेरुआ / रतुआ' },
    aliases: ['leaf rust', 'brown rust', 'yellow rust', 'black rust', 'rust', 'तांबेरा', 'तांबेर', 'पर्ण गेरुआ', 'गेरुआ', 'रतुआ', 'tambera'],
    sections: {
      symptoms: {
        en: 'Small orange-brown pustules appear on leaves and may spread across the canopy.',
        mr: 'पानांवर लहान नारिंगी-तपकिरी फोड (pustules) दिसतात व संपूर्ण पिकावर पसरू शकतात.',
        hi: 'पत्तियों पर छोटे नारंगी-भूरे दाने दिखाई देते हैं और पूरी फसल में फैल सकते हैं।',
      },
      causes: {
        en: 'A wind-dispersed fungus that infects wheat under favorable temperatures and moisture.',
        mr: 'वाऱ्याद्वारे पसरणारी बुरशी अनुकूल तापमान व ओलाव्यात गव्हावर प्रादुर्भाव करते.',
        hi: 'यह हवा से फैलने वाली फफूंद अनुकूल तापमान और नमी में गेहूं को संक्रमित करती है।',
      },
      prevention: {
        en: 'Grow rust-resistant varieties and remove volunteer wheat plants.',
        mr: 'तांबेरा-प्रतिकारक वाण लावा आणि स्वयंउगवलेला गहू नष्ट करा.',
        hi: 'गेरुआ-रोधी किस्में बोएँ और स्व-उगे गेहूं के पौधे हटाएँ।',
      },
      treatment: {
        en: 'Use local crop advisories and consult your Krishi Kendra to decide whether registered fungicide treatment is warranted; no fixed dose is listed in our dataset.',
        mr: 'नोंदणीकृत बुरशीनाशकाची आवश्यकता आहे का हे स्थानिक कृषी केंद्राच्या सल्ल्याने ठरवा.',
        hi: 'पंजीकृत फफूंदनाशी की आवश्यकता जानने के लिए स्थानीय कृषि सलाह और कृषि केंद्र से संपर्क करें।',
      },
    },
  },
  {
    id: 'wheat_powdery_mildew',
    crop: 'wheat',
    scientificName: 'Blumeria graminis',
    title: { en: 'Wheat Powdery Mildew', mr: 'गहू भुरी रोग', hi: 'गेहूं चूर्णिल आसिता' },
    aliases: ['powdery mildew', 'mildew', 'भुरी', 'भूरी', 'चूर्णिल आसिता', 'पाउडरी मिल्ड्यू', 'bhuri'],
    sections: {
      symptoms: {
        en: 'White powdery growth appears on leaves and stems, later becoming dull or gray.',
        mr: 'पाने व खोडावर पांढरी भुकटीसारखी बुरशी दिसते आणि नंतर ती फिकट किंवा राखाडी होते.',
        hi: 'पत्तियों व तने पर सफेद पाउडर जैसी परत दिखती है, जो बाद में धुंधली या भूरी हो जाती है।',
      },
      causes: {
        en: 'A fungus favored by dense crop growth and mild, humid conditions.',
        mr: 'दाट पीक आणि सौम्य-दमट हवामानात ही बुरशी वाढते.',
        hi: 'यह फफूंद घनी फसल और हल्के-नम मौसम में बढ़ती है।',
      },
      prevention: {
        en: 'Avoid excess nitrogen and maintain suitable plant spacing.',
        mr: 'अतिरिक्त नत्र खत टाळा आणि योग्य रोपण अंतर ठेवा.',
        hi: 'अधिक नाइट्रोजन न दें और उचित पौध दूरी बनाए रखें।',
      },
      treatment: {
        en: 'Remove volunteer hosts and consult local Krishi Kendra extension services about treatment thresholds.',
        mr: 'स्वयंउगवलेली यजमान रोपे काढा आणि उपचाराच्या पातळीसाठी स्थानिक कृषी केंद्राचा सल्ला घ्या.',
        hi: 'स्व-उगे पौधे हटाएँ और उपचार के स्तर के लिए स्थानीय कृषि केंद्र से सलाह लें।',
      },
    },
  },
  {
    id: 'wheat_loose_smut',
    crop: 'wheat',
    scientificName: 'Ustilago tritici',
    title: { en: 'Wheat Loose Smut', mr: 'गहू काजळी रोग', hi: 'गेहूं अनावृत कंडुआ' },
    aliases: ['loose smut', 'smut', 'काजळी', 'काजळ', 'अनावृत कंडुआ', 'कंडुआ', 'kajli'],
    sections: {
      symptoms: {
        en: 'Wheat ears emerge as dark powdery masses in place of healthy grain.',
        mr: 'निरोगी दाण्यांऐवजी कणसांतून काळी पावडरसारखी भुकटी बाहेर येते.',
        hi: 'स्वस्थ दानों की जगह गेहूं की बालियाँ काले पाउडर जैसे चूर्ण के रूप में निकलती हैं।',
      },
      causes: {
        en: 'A seed-borne fungus that infects seedlings internally and becomes visible at heading.',
        mr: 'ही बियाणेजन्य बुरशी रोपांत सुप्त राहून कणसे येताना दिसते.',
        hi: 'यह बीज-जनित फफूंद पौधे को अंदर से संक्रमित करती है और बाली निकलने पर दिखती है।',
      },
      prevention: {
        en: 'Plant certified, disease-free seed and choose resistant varieties.',
        mr: 'प्रमाणित रोगमुक्त बियाणे वापरा आणि रोगप्रतिकारक वाण निवडा.',
        hi: 'प्रमाणित रोगमुक्त बीज बोएँ और प्रतिरोधी किस्में चुनें।',
      },
      treatment: {
        en: 'Foliar sprays do not cure infected ears—use clean seed for future sowing and seek local Krishi Kendra seed-treatment advice.',
        mr: 'उभ्या पिकावर फवारणीने हा रोग बरा होत नाही—पुढच्या पेरणीत स्वच्छ बियाणे वापरा व बीजप्रक्रियेसाठी कृषी केंद्राचा सल्ला घ्या.',
        hi: 'खड़ी फसल पर छिड़काव से यह ठीक नहीं होता—अगली बुवाई में स्वच्छ बीज बोएँ व बीज उपचार के लिए कृषि केंद्र से पूछें।',
      },
    },
  },

  // ── Sugarcane ──────────────────────────────────────────────────────────────
  {
    id: 'sugarcane_red_rot',
    crop: 'sugarcane',
    scientificName: 'Colletotrichum falcatum',
    title: { en: 'Sugarcane Red Rot', mr: 'ऊस तांबडा कुज रोग', hi: 'गन्ना लाल सड़न रोग' },
    aliases: ['red rot', 'तांबडा कुज', 'तांबड्या कुज', 'लाल सड', 'लाल सड़न'],
    sections: {
      symptoms: {
        en: 'Canes show red internal tissue with pale cross-bands, and tops may dry prematurely.',
        mr: 'ऊस उभा चिरल्यास आत लालसर गर व फिकट आडवे पट्टे दिसतात आणि शेंडा लवकर वाळतो.',
        hi: 'गन्ना चीरने पर अंदर लाल गूदा व हल्की आड़ी धारियाँ दिखती हैं और ऊपरी सिरा समय से पहले सूख सकता है।',
      },
      causes: {
        en: 'A fungus carried in infected setts and crop residue.',
        mr: 'ही बुरशी बाधित बेणे आणि पिकाच्या अवशेषांतून पसरते.',
        hi: 'यह फफूंद संक्रमित गन्ना बीज (सेट्स) और फसल अवशेषों से फैलती है।',
      },
      prevention: {
        en: 'Plant healthy setts, use resistant varieties, and remove diseased clumps early.',
        mr: 'निरोगी बेणे वापरा, रोगप्रतिकारक वाण निवडा आणि रोगट बेटे लवकर काढून टाका.',
        hi: 'स्वस्थ बीज (सेट्स) लगाएँ, प्रतिरोधी किस्में बोएँ और रोगग्रस्त थान जल्दी हटाएँ।',
      },
      treatment: {
        en: 'Rogue infected stools promptly and follow local Krishi Kendra recommendations for sett treatment.',
        mr: 'बाधित बेटे तात्काळ काढून नष्ट करा आणि बेणे प्रक्रियेसाठी स्थानिक कृषी केंद्राच्या शिफारसी पाळा.',
        hi: 'संक्रमित थान तुरंत उखाड़ें और बीज उपचार के लिए स्थानीय कृषि केंद्र की सलाह का पालन करें।',
      },
    },
  },
  {
    id: 'sugarcane_smut',
    crop: 'sugarcane',
    scientificName: 'Sporisorium scitamineum',
    title: { en: 'Sugarcane Smut', mr: 'ऊस चाबूक काजळी', hi: 'गन्ना कंडुआ रोग' },
    aliases: ['smut', 'whip smut', 'चाबूक काजळी', 'काजळी', 'काजळ', 'कंडुआ'],
    sections: {
      symptoms: {
        en: 'A black whip-like structure emerges from the growing point and plants may become thin.',
        mr: 'शेंड्यातून काळा चाबकासारखा कोंब बाहेर येतो आणि ऊस बारीक राहतो.',
        hi: 'पौधे के ऊपरी सिरे से काले चाबुक जैसी संरचना निकलती है और गन्ना पतला रह जाता है।',
      },
      causes: {
        en: 'A fungus spread through infected setts and airborne spores.',
        mr: 'ही बुरशी बाधित बेणे व हवेतील बीजाणूंमार्फत पसरते.',
        hi: 'यह फफूंद संक्रमित गन्ना बीज व हवा में उड़ने वाले बीजाणुओं से फैलती है।',
      },
      prevention: {
        en: 'Use clean seed cane and plant resistant varieties where available.',
        mr: 'रोगमुक्त बेणे वापरा आणि उपलब्ध असल्यास प्रतिरोधक वाणांची लागवड करा.',
        hi: 'स्वच्छ गन्ना बीज बोएँ और उपलब्ध हो तो प्रतिरोधी किस्में लगाएँ।',
      },
      treatment: {
        en: 'Remove and destroy smut whips before spores spread (enclose in a bag first), and replace infected clumps.',
        mr: 'बीजाणू पसरण्यापूर्वी काळा चाबूक पिशवीत झाकून काढून नष्ट करा आणि बाधित बेटे बदला.',
        hi: 'बीजाणु फैलने से पहले कंडुआ चाबुक को थैली में ढककर हटाएँ व नष्ट करें, और संक्रमित थान बदलें।',
      },
    },
  },

  // ── Soybean ────────────────────────────────────────────────────────────────
  {
    id: 'soybean_rust',
    crop: 'soybean',
    scientificName: 'Phakopsora pachyrhizi',
    title: { en: 'Soybean Rust', mr: 'सोयाबीन तांबेरा रोग', hi: 'सोयाबीन रस्ट / तांबेरा' },
    aliases: ['soybean rust', 'rust', 'तांबेरा', 'तांबेर', 'रस्ट', 'गेरुआ', 'tambera'],
    sections: {
      symptoms: {
        en: 'Tiny tan or reddish-brown pustules develop mainly on the lower leaf surface.',
        mr: 'मुख्यतः पानांच्या खालच्या बाजूला बारीक फिकट तपकिरी किंवा तांबूस फोड येतात.',
        hi: 'मुख्य रूप से पत्ती की निचली सतह पर छोटे हल्के भूरे या लाल-भूरे दाने बनते हैं।',
      },
      causes: {
        en: 'A wind-dispersed fungus that spreads rapidly in warm, humid conditions.',
        mr: 'वाऱ्याद्वारे पसरणारी बुरशी उबदार व दमट हवामानात वेगाने वाढते.',
        hi: 'यह हवा से फैलने वाली फफूंद गर्म और नमी वाले मौसम में तेजी से बढ़ती है।',
      },
      prevention: {
        en: 'Use resistant varieties where available and monitor regional alerts.',
        mr: 'उपलब्ध असल्यास सहनशील वाण वापरा आणि प्रादेशिक रोग सूचनांवर लक्ष ठेवा.',
        hi: 'उपलब्ध हो तो प्रतिरोधी किस्म बोएँ और क्षेत्रीय रोग चेतावनियों की निगरानी करें।',
      },
      treatment: {
        en: 'Follow local Krishi Kendra advisories before considering a registered fungicide; no fixed dosage is listed in our dataset.',
        mr: 'नोंदणीकृत बुरशीनाशकाचा विचार करण्यापूर्वी स्थानिक कृषी केंद्राच्या सल्ल्याचे पालन करा.',
        hi: 'पंजीकृत फफूंदनाशी से पहले स्थानीय कृषि केंद्र की सलाह का पालन करें।',
      },
    },
  },
  {
    id: 'soybean_bacterial_pustule',
    crop: 'soybean',
    scientificName: 'Xanthomonas axonopodis pv. glycines',
    title: { en: 'Soybean Bacterial Pustule', mr: 'सोयाबीन जीवाणूजन्य ठिपके', hi: 'सोयाबीन जीवाणु पुस्ट्यूल' },
    aliases: ['bacterial pustule', 'pustule', 'जीवाणुजन्य ठिपके', 'जीवाणु पुस्ट्यूल'],
    sections: {
      symptoms: {
        en: 'Small raised spots appear on leaves, often with yellow halos and torn centers.',
        mr: 'पानांवर लहान उंचावलेले ठिपके दिसतात; बहुधा सभोवती पिवळे वलय व मध्यभाग फाटलेला असतो.',
        hi: 'पत्तियों पर छोटे उभरे हुए धब्बे दिखते हैं, जिनमें अक्सर पीला घेरा और फटा हुआ केंद्र होता है।',
      },
      causes: {
        en: 'Bacteria carried in seed and spread by rain splash or field operations in wet foliage.',
        mr: 'हे जीवाणू बियाण्याद्वारे येतात व पावसाचे शिंतोडे किंवा ओल्या पिकात शेतीकामाने पसरतात.',
        hi: 'यह जीवाणु बीज में रहता है और बारिश की छींट या गीले खेत में काम करने से फैलता है।',
      },
      prevention: {
        en: 'Use clean seed, rotate crops, and avoid working fields when foliage is wet.',
        mr: 'स्वच्छ बियाणे वापरा, पीक फेरपालट करा आणि पाने ओली असताना शेतात काम करणे टाळा.',
        hi: 'स्वच्छ बीज बोएँ, फसल चक्र अपनाएँ और पत्तियाँ गीली होने पर खेत में काम न करें।',
      },
      treatment: {
        en: 'Remove infected residue after harvest and use healthy seed next season; consult your local Krishi Kendra if symptoms spread.',
        mr: 'काढणीनंतर बाधित अवशेष काढा व पुढील हंगामात निरोगी बियाणे वापरा.',
        hi: 'कटाई के बाद संक्रमित अवशेष हटाएँ और अगले मौसम में स्वस्थ बीज उपयोग करें।',
      },
    },
  },
  {
    id: 'soybean_charcoal_rot',
    crop: 'soybean',
    scientificName: 'Macrophomina phaseolina',
    title: { en: 'Soybean Charcoal Rot', mr: 'सोयाबीन खोडकुज / चारकोल रॉट', hi: 'सोयाबीन चारकोल रॉट' },
    aliases: ['charcoal rot', 'खोडकुज', 'चारकोल रॉट', 'काला तना सड़न'],
    sections: {
      symptoms: {
        en: 'Plants wilt early; lower stems and roots show gray discoloration and tiny black specks.',
        mr: 'झाडे लवकर कोमेजतात; खोडाचा खालचा भाग व मुळे राखाडी पडून बारीक काळे ठिपके दिसतात.',
        hi: 'पौधे जल्दी मुरझाते हैं; निचले तने व जड़ों में धूसर रंग और बारीक काले कण दिखते हैं।',
      },
      causes: {
        en: 'A soil-borne fungus favored by hot, dry stress and susceptible plants.',
        mr: 'ही मातीजन्य बुरशी उष्ण व कोरड्या हवामानाच्या ताणात वाढते.',
        hi: 'यह मिट्टी-जनित फफूंद गर्म व सूखे मौसम के तनाव और संवेदनशील पौधों में बढ़ती है।',
      },
      prevention: {
        en: 'Maintain soil moisture where possible and rotate crops.',
        mr: 'शक्य असल्यास मातीत ओलावा टिकवा आणि पीक फेरपालट करा.',
        hi: 'जहाँ संभव हो मिट्टी में नमी बनाए रखें और फसल चक्र अपनाएँ।',
      },
      treatment: {
        en: 'Remove crop residue and choose locally adapted varieties for future planting; consult your Krishi Kendra for moisture management.',
        mr: 'पिकाचे अवशेष काढून टाका व पुढील पेरणीसाठी स्थानिक अनुकूल वाण निवडा.',
        hi: 'फसल अवशेष हटाएँ और अगली बुवाई के लिए स्थानीय अनुकूल किस्में चुनें।',
      },
    },
  },

  // ── Maize ──────────────────────────────────────────────────────────────────
  {
    id: 'maize_northern_leaf_blight',
    crop: 'maize',
    scientificName: 'Exserohilum turcicum',
    title: { en: 'Maize Northern Leaf Blight', mr: 'मका पानांवरील करपा', hi: 'मक्का उत्तरी पत्ती झुलसा' },
    aliases: ['northern leaf blight', 'turcicum', 'cigar-shaped', 'करपा', 'करप', 'blight', 'उत्तरी पत्ती झुलसा'],
    sections: {
      symptoms: {
        en: 'Long cigar-shaped gray-green lesions spread along leaf blades.',
        mr: 'पानांवर सिगारच्या आकाराचे लांबट राखाडी-हिरवे डाग लांबवर पसरतात.',
        hi: 'पत्तियों की सतह पर सिगार के आकार के लंबे भूरे-हरे धब्बे फैलते हैं।',
      },
      causes: {
        en: 'A fungus that survives on maize residue and spreads in humid weather.',
        mr: 'ही बुरशी मक्याच्या अवशेषांवर टिकून राहते व दमट हवामानात पसरते.',
        hi: 'यह फफूंद मक्का के अवशेषों पर जीवित रहती है और नम मौसम में फैलती है।',
      },
      prevention: {
        en: 'Rotate crops, manage residue, and plant tolerant varieties where available.',
        mr: 'पीक फेरपालट करा, अवशेष व्यवस्थापन करा आणि सहनशील वाणांची लागवड करा.',
        hi: 'फसल चक्र अपनाएँ, अवशेष प्रबंधित करें और उपलब्ध हो तो सहनशील किस्में बोएँ।',
      },
      treatment: {
        en: 'Scout early and follow local Krishi Kendra guidance for management decisions.',
        mr: 'सुरुवातीपासून निरीक्षण करा आणि व्यवस्थापनासाठी स्थानिक कृषी केंद्राचा सल्ला घ्या.',
        hi: 'जल्दी निगरानी करें और प्रबंधन निर्णयों के लिए स्थानीय कृषि केंद्र की सलाह का पालन करें।',
      },
    },
  },
  {
    id: 'maize_gray_leaf_spot',
    crop: 'maize',
    scientificName: 'Cercospora zeae-maydis',
    title: { en: 'Maize Gray Leaf Spot', mr: 'मका करडे ठिपके', hi: 'मक्का भूरा पत्ती धब्बा' },
    aliases: ['gray leaf spot', 'grey leaf spot', 'करडे ठिपके', 'भूरा पत्ती धब्बा'],
    sections: {
      symptoms: {
        en: 'Rectangular gray or tan lesions form between leaf veins, often starting low on the plant.',
        mr: 'पानांच्या शिरांच्या मधील भागात चौकोनी राखाडी किंवा तपकिरी डाग खालच्या पानांवरून सुरू होतात.',
        hi: 'पत्तियों की नसों के बीच आयताकार भूरे या सलेटी धब्बे बनते हैं, जो अक्सर निचले हिस्सों से शुरू होते हैं।',
      },
      causes: {
        en: 'A residue-borne fungus favored by prolonged humidity and dense canopies.',
        mr: 'अवशेषांमधून येणारी बुरशी दीर्घकाळ टिकणाऱ्या आर्द्रतेत व दाट पिकात वाढते.',
        hi: 'अवशेष-जनित फफूंद लंबे समय की नमी और घनी फसल में बढ़ती है।',
      },
      prevention: {
        en: 'Rotate crops, manage residue, and maintain suitable plant spacing.',
        mr: 'पीक फेरपालट करा, अवशेष स्वच्छ करा आणि योग्य रोपण अंतर राखा.',
        hi: 'फसल चक्र अपनाएँ, अवशेष प्रबंधित करें और उचित पौध दूरी रखें।',
      },
      treatment: {
        en: 'Protect upper leaves by following region-specific Krishi Kendra crop advisories.',
        mr: 'प्रादेशिक कृषी केंद्राच्या सल्ल्याचे पालन करून वरच्या पानांचे संरक्षण करा.',
        hi: 'क्षेत्र-विशिष्ट कृषि सलाह का पालन करके ऊपरी पत्तियों को बचाएँ।',
      },
    },
  },
  {
    id: 'maize_downy_mildew',
    crop: 'maize',
    scientificName: 'Peronosclerospora spp.',
    title: { en: 'Maize Downy Mildew', mr: 'मका केवडा रोग', hi: 'मक्का डाउनी मिल्ड्यू' },
    aliases: ['downy mildew', 'केवडा', 'केवड', 'डाउनी मिल्ड्यू', 'तुलासिता', 'kevda'],
    sections: {
      symptoms: {
        en: 'Pale stripes run along leaves; plants may be stunted and produce poorly formed ears.',
        mr: 'पानांवर लांबट फिकट पट्ट्या दिसतात; झाडांची वाढ खुंटून कणसे नीट भरत नाहीत.',
        hi: 'पत्तियों पर हल्की धारियाँ दिखती हैं; पौधे बौने रह सकते हैं और भुट्टे कमजोर बनते हैं।',
      },
      causes: {
        en: 'A pathogen carried in infected seed or plant debris, depending on the region.',
        mr: 'हा रोग बाधित बियाणे किंवा पिकाच्या अवशेषांमधून येतो.',
        hi: 'यह रोगक्षेत्र के अनुसार संक्रमित बीज या पौध अवशेषों से फैलता है।',
      },
      prevention: {
        en: 'Use clean seed and locally recommended resistant varieties.',
        mr: 'स्वच्छ बियाणे व स्थानिक शिफारसीनुसार रोगप्रतिकारक वाण वापरा.',
        hi: 'स्वच्छ बीज और स्थानीय रूप से अनुशंसित प्रतिरोधी किस्में बोएँ।',
      },
      treatment: {
        en: 'Remove affected plants early and consult local Krishi Kendra extension services about seed health.',
        mr: 'बाधित रोपे लवकर काढून टाका आणि बियाणे आरोग्यासाठी स्थानिक कृषी केंद्राचा सल्ला घ्या.',
        hi: 'प्रभावित पौधे हटाएँ और बीज स्वास्थ्य के लिए स्थानीय कृषि केंद्र से सलाह लें।',
      },
    },
  },

  // ── Grapes ─────────────────────────────────────────────────────────────────
  {
    id: 'grapes_downy_mildew',
    crop: 'grapes',
    scientificName: 'Plasmopara viticola',
    title: { en: 'Grape Downy Mildew', mr: 'द्राक्ष केवडा रोग', hi: 'अंगूर डाउनी मिल्ड्यू' },
    aliases: ['downy mildew', 'oil spot', 'oil spots', 'केवडा', 'केवड', 'डाउनी मिल्ड्यू', 'kevda'],
    sections: {
      symptoms: {
        en: 'Yellow oil-like spots appear on upper leaves and white down may form beneath them.',
        mr: 'पानांच्या वरच्या बाजूला तेलासारखे पिवळे ठिपके येतात व खालच्या बाजूला पांढरी कापसासारखी बुरशी दिसते.',
        hi: 'ऊपरी पत्तियों पर तेल जैसे पीले धब्बे दिखते हैं और निचली सतह पर सफेद रोएँदार परत बन सकती है।',
      },
      causes: {
        en: 'A pathogen favored by warm, wet weather and prolonged leaf wetness.',
        mr: 'उबदार, पावसाळी हवामान व पानांवर जास्त वेळ ओलावा राहिल्यास हा रोग वेगाने वाढतो.',
        hi: 'यह रोग गर्म, गीले मौसम और पत्तियों के लंबे समय तक गीले रहने पर बढ़ता है।',
      },
      prevention: {
        en: 'Train an open canopy, remove infected leaves, and improve vineyard drainage.',
        mr: 'वेलीचा मंडप मोकळा व हवेशीर ठेवा, बाधित पाने काढा आणि बागेत निचरा सुधारा.',
        hi: 'कैनोपी खुली रखें, संक्रमित पत्तियाँ हटाएँ और जल निकासी सुधारें।',
      },
      treatment: {
        en: 'Follow local disease alerts and Krishi Kendra label guidance for any approved protective spray; no fixed chemical dose is specified in our dataset.',
        mr: 'स्थानिक रोग सूचना व कृषी केंद्राच्या शिफारसींनुसारच प्रमाणित बुरशीनाशक फवारणी करा.',
        hi: 'स्थानीय रोग चेतावनी और कृषि केंद्र के लेबल दिशानिर्देशों के अनुसार ही अनुमोदित छिड़काव करें।',
      },
    },
  },
  {
    id: 'grapes_powdery_mildew',
    crop: 'grapes',
    scientificName: 'Erysiphe necator',
    title: { en: 'Grape Powdery Mildew', mr: 'द्राक्ष भुरी रोग', hi: 'अंगूर चूर्णिल आसिता / भुरी' },
    aliases: ['powdery mildew', 'mildew', 'भुरी', 'भूरी', 'चूर्णिल आसिता', 'पाउडरी मिल्ड्यू', 'bhuri'],
    sections: {
      symptoms: {
        en: 'White-gray powder coats leaves, shoots, or berries; young berries may crack.',
        mr: 'पाने, काड्या किंवा घडांवर पांढरी-राखाडी भुकटी जमा होते; कोवळ्या मण्यांना तडे जाऊ शकतात.',
        hi: 'पत्तियों, टहनियों या दानों पर सफेद-भूरी पाउडर जैसी परत जम जाती है; छोटे दाने फट सकते हैं।',
      },
      causes: {
        en: 'A fungus that can develop even without free water in warm, shaded canopies.',
        mr: 'उबदार व सावलीत असलेल्या दाट मंडपात पाण्याच्या थेंबांशिवायही ही बुरशी वाढते.',
        hi: 'यह फफूंद गर्म व छायादार घनी कैनोपी में बिना मुक्त पानी के भी विकसित हो सकती है।',
      },
      prevention: {
        en: 'Prune vines for sunlight and airflow and remove infected plant material.',
        mr: 'सूर्यप्रकाश व हवा खेळती राहण्यासाठी योग्य छाटणी करा आणि बाधित भाग काढून टाका.',
        hi: 'धूप और हवा के लिए छंटाई करें और संक्रमित सामग्री हटाएँ।',
      },
      treatment: {
        en: 'Monitor early and consult regional Krishi Kendra extension guidance for suitable registered controls; no fixed chemical dose is listed in our dataset.',
        mr: 'सुरुवातीलाच निरीक्षण करा आणि प्रमाणित उपायांसाठी प्रादेशिक कृषी केंद्राचा सल्ला घ्या.',
        hi: 'जल्दी निगरानी करें और उपयुक्त नियंत्रण के लिए क्षेत्रीय कृषि केंद्र से सलाह लें।',
      },
    },
  },
  {
    id: 'grapes_anthracnose',
    crop: 'grapes',
    scientificName: 'Elsinoe ampelina',
    title: { en: 'Grape Anthracnose', mr: 'द्राक्ष करपा / पक्षी-डोळा ठिपके', hi: 'अंगूर एन्थ्रेक्नोज' },
    aliases: ['anthracnose', 'bird eye', 'करपा', 'करप', 'पक्षी डोळा', 'एन्थ्रेक्नोज'],
    sections: {
      symptoms: {
        en: 'Dark sunken spots form on leaves and berries; lesions may have pale gray centers.',
        mr: 'पाने व मण्यांवर गडद खोलगट ठिपके पडतात; मध्यभागी फिकट रंग असू शकतो.',
        hi: 'पत्तियों व दानों पर गहरे धँसे हुए धब्बे बनते हैं, जिनके बीच में हल्का रंग हो सकता है।',
      },
      causes: {
        en: 'A fungus that survives in infected canes and spreads during rainy periods.',
        mr: 'ही बुरशी बाधित काड्यांमध्ये टिकून राहते व पावसाळी काळात पसरते.',
        hi: 'यह फफूंद संक्रमित टहनियों में जीवित रहती है और बारिश के मौसम में फैलती है।',
      },
      prevention: {
        en: 'Prune out infected canes and remove mummified berries.',
        mr: 'रोगट काड्या कापून टाका आणि वाळलेले रोगट मणी बागेतून काढा.',
        hi: 'संक्रमित टहनियाँ काटकर हटाएँ और सूखे रोगग्रस्त दाने साफ करें।',
      },
      treatment: {
        en: 'Clean affected material and seek local Krishi Kendra advice before applying crop protection products.',
        mr: 'बाधित भाग स्वच्छ करा आणि फवारणीपूर्वी स्थानिक कृषी केंद्राचा सल्ला घ्या.',
        hi: 'प्रभावित सामग्री साफ करें और कोई भी उत्पाद छिड़कने से पहले स्थानीय कृषि केंद्र से सलाह लें।',
      },
    },
  },

  // ── Banana ─────────────────────────────────────────────────────────────────
  {
    id: 'banana_black_sigatoka',
    crop: 'banana',
    scientificName: 'Pseudocercospora fijiensis',
    title: { en: 'Banana Black Sigatoka', mr: 'केळी सिगाटोका करपा', hi: 'केला ब्लैक सिगाटोका' },
    aliases: ['black sigatoka', 'sigatoka', 'सिगाटोका', 'सिगाटोका करपा'],
    sections: {
      symptoms: {
        en: 'Dark streaks and spots expand on leaves, reducing green leaf area.',
        mr: 'पानांवर गडद रेषा व डाग पसरून पानांचा हिरवा भाग कमी होतो.',
        hi: 'पत्तियों पर गहरी धारियाँ व धब्बे फैलते हैं जिससे हरी पत्ती का क्षेत्र घटता है।',
      },
      causes: {
        en: 'A fungus spread by spores in humid conditions and from infected leaves.',
        mr: 'ही बुरशी दमट हवामानात बीजाणूंद्वारे व बाधित पानांमुळे पसरते.',
        hi: 'यह फफूंद नमी वाले मौसम में बीजाणुओं और संक्रमित पत्तियों से फैलती है।',
      },
      prevention: {
        en: 'Remove infected leaves, improve airflow and drainage, and use clean planting material.',
        mr: 'बाधित पाने काढा, हवा व निचरा सुधारा आणि स्वच्छ रोपे वापरा.',
        hi: 'संक्रमित पत्तियाँ हटाएँ, हवा व जल निकासी सुधारें और स्वच्छ पौध लगाएँ।',
      },
      treatment: {
        en: 'Follow local Krishi Kendra banana advisories for timing and approved control measures.',
        mr: 'योग्य वेळ व प्रमाणित उपायांसाठी स्थानिक कृषी केंद्राच्या केळी मार्गदर्शनाचा वापर करा.',
        hi: 'नियंत्रण समय और अनुमोदित उपायों के लिए स्थानीय कृषि केंद्र की केला सलाह का पालन करें।',
      },
    },
  },
  {
    id: 'banana_fusarium_wilt',
    crop: 'banana',
    scientificName: 'Fusarium oxysporum f. sp. cubense',
    title: { en: 'Banana Fusarium Wilt (Panama)', mr: 'केळी पनामा मर', hi: 'केला पनामा मुरझान' },
    aliases: ['fusarium wilt', 'panama wilt', 'panama', 'पनामा', 'पनामा मर', 'फ्यूजेरियम'],
    sections: {
      symptoms: {
        en: 'Older leaves yellow, collapse around the pseudostem, and cut stems show internal vascular browning.',
        mr: 'जुनी पाने पिवळी पडून खोडाभोवती वाकून लटकतात आणि कापलेल्या बुंध्यात आत तपकिरी रेषा दिसतात.',
        hi: 'पुरानी पत्तियाँ पीली पड़कर तने के चारों ओर लटक जाती हैं और अंदर की नसें भूरी दिखती हैं।',
      },
      causes: {
        en: 'A persistent soil-borne fungus spread through infected planting material and soil movement.',
        mr: 'ही दीर्घकाळ टिकणारी मातीजन्य बुरशी बाधित रोपे व मातीच्या वाहतुकीने पसरते.',
        hi: 'यह मिट्टी-जनित फफूंद लंबे समय तक रहती है और संक्रमित पौध सामग्री व मिट्टी के साथ फैलती है।',
      },
      prevention: {
        en: 'Plant resistant varieties and avoid moving soil from affected areas.',
        mr: 'रोगप्रतिकारक वाण लावा आणि बाधित भागातील माती इतरत्र नेणे टाळा.',
        hi: 'प्रतिरोधी किस्में लगाएँ और प्रभावित क्षेत्र की मिट्टी बाहर ले जाने से बचें।',
      },
      treatment: {
        en: 'Remove affected mats and do not replant susceptible bananas in infested soil; consult your local Krishi Kendra.',
        mr: 'बाधित झाडे काढून नष्ट करा आणि बाधित जमिनीत संवेदनशील केळी पुन्हा लावू नका.',
        hi: 'प्रभावित पौधे हटाएँ और संक्रमित मिट्टी में संवेदनशील केला दोबारा न लगाएँ; कृषि केंद्र से सलाह लें।',
      },
    },
  },
  {
    id: 'banana_bacterial_wilt',
    crop: 'banana',
    scientificName: 'Ralstonia / Xanthomonas wilt',
    title: { en: 'Banana Bacterial Wilt', mr: 'केळी जीवाणूजन्य मर', hi: 'केला जीवाणु मुरझान' },
    aliases: ['bacterial wilt', 'moko', 'जीवाणु मर', 'जीवाणु मुरझान', 'मोको'],
    sections: {
      symptoms: {
        en: 'Leaves wilt and fruits may ripen unevenly; cut stems can ooze pale bacterial droplets.',
        mr: 'पाने कोमेजतात व घड असमान पिकू शकतात; कापलेल्या बुंध्यातून चिकट थेंब बाहेर येतात.',
        hi: 'पत्तियाँ मुरझाती हैं व फल असमान पक सकते हैं; कटे तने से जीवाणु द्रव निकल सकता है।',
      },
      causes: {
        en: 'Bacteria spread by insects, contaminated tools, and infected planting material.',
        mr: 'हे जीवाणू कीटक, दूषित औजारे आणि बाधित रोपांद्वारे पसरतात.',
        hi: 'यह जीवाणु कीटों, दूषित औज़ारों और संक्रमित पौध सामग्री से फैलता है।',
      },
      prevention: {
        en: 'Use clean suckers, disinfect tools between plants, and remove infected plants promptly.',
        mr: 'स्वच्छ रोपे वापरा, प्रत्येक झाडानंतर औजारे निर्जंतुक करा आणि बाधित झाडे तात्काळ काढा.',
        hi: 'स्वच्छ पौध लगाएँ, हर पौधे के बाद औज़ार साफ करें और संक्रमित पौधे तुरंत हटाएँ।',
      },
      treatment: {
        en: 'Rogue affected mats and follow local Krishi Kendra quarantine and sanitation advice.',
        mr: 'बाधित झाडे नष्ट करा आणि स्थानिक कृषी केंद्राच्या स्वच्छता व प्रतिबंधक सल्ल्याचे पालन करा.',
        hi: 'प्रभावित पौधे उखाड़कर नष्ट करें और स्थानीय कृषि केंद्र की स्वच्छता सलाह का पालन करें।',
      },
    },
  },

  // ── Groundnut ──────────────────────────────────────────────────────────────
  {
    id: 'groundnut_early_leaf_spot',
    crop: 'groundnut',
    scientificName: 'Passalora arachidicola',
    title: { en: 'Groundnut Early Leaf Spot (Tikka)', mr: 'शेंगदाणा टिक्का रोग (लवकर)', hi: 'मूंगफली अगेती टिक्का रोग' },
    aliases: ['early leaf spot', 'tikka', 'टिक्का', 'लवकर येणारे ठिपके'],
    sections: {
      symptoms: {
        en: 'Small brown spots with yellow halos appear on older leaves and may cause defoliation.',
        mr: 'जुन्या पानांवर पिवळ्या कडांचे लहान तपकिरी ठिपके दिसतात व पानगळ होऊ शकते.',
        hi: 'पुरानी पत्तियों पर पीले घेरे वाले छोटे भूरे धब्बे दिखते हैं और पत्तियाँ झड़ सकती हैं।',
      },
      causes: {
        en: 'A fungus that survives in crop debris and spreads by rain splash.',
        mr: 'ही बुरशी पिकाच्या अवशेषांत टिकते व पावसाच्या शिंतोड्यांनी पसरते.',
        hi: 'यह फफूंद फसल अवशेषों में जीवित रहती है और बारिश की छींट से फैलती है।',
      },
      prevention: {
        en: 'Rotate crops, manage residue, and avoid extended leaf wetness.',
        mr: 'पीक फेरपालट करा, अवशेष व्यवस्थापन करा आणि पानांवर जास्त वेळ ओलावा टाळा.',
        hi: 'फसल चक्र अपनाएँ, अवशेष प्रबंधित करें और पत्तियों को अधिक समय गीला न रहने दें।',
      },
      treatment: {
        en: 'Remove infected debris and follow local Krishi Kendra extension recommendations.',
        mr: 'बाधित अवशेष काढून टाका आणि स्थानिक कृषी केंद्राच्या शिफारसींचे पालन करा.',
        hi: 'संक्रमित अवशेष हटाएँ और स्थानीय कृषि केंद्र की सिफारिशों का पालन करें।',
      },
    },
  },
  {
    id: 'groundnut_late_leaf_spot',
    crop: 'groundnut',
    scientificName: 'Nothopassalora personata',
    title: { en: 'Groundnut Late Leaf Spot', mr: 'शेंगदाणा उशिरा येणारे ठिपके', hi: 'मूंगफली पछेती टिक्का रोग' },
    aliases: ['late leaf spot', 'उशिरा येणारे ठिपके', 'पछेती टिक्का'],
    sections: {
      symptoms: {
        en: 'Dark brown to black spots develop, often on the lower leaf surface, followed by leaf drop.',
        mr: 'गडद तपकिरी ते काळे ठिपके बहुधा पानांच्या खालच्या बाजूला येऊन पानगळ होते.',
        hi: 'गहरे भूरे से काले धब्बे अक्सर पत्ती की निचली सतह पर बनते हैं, जिसके बाद पत्तियाँ गिरती हैं।',
      },
      causes: {
        en: 'A fungus favored by humid weather and dense foliage.',
        mr: 'दमट हवामान आणि दाट पिकात ही बुरशी वाढते.',
        hi: 'यह फफूंद नमी वाले मौसम और घनी फसल में बढ़ती है।',
      },
      prevention: {
        en: 'Use crop rotation, suitable spacing, and timely field scouting.',
        mr: 'पीक फेरपालट, योग्य अंतर आणि वेळेवर शेत निरीक्षण करा.',
        hi: 'फसल चक्र, उचित दूरी और समय पर खेत की निगरानी अपनाएँ।',
      },
      treatment: {
        en: 'Use regional disease advisories and consult your local Krishi Kendra to guide any registered treatment.',
        mr: 'नोंदणीकृत उपचारासाठी प्रादेशिक रोग सूचना आणि स्थानिक कृषी केंद्राचा सल्ला घ्या.',
        hi: 'किसी भी पंजीकृत उपचार के लिए क्षेत्रीय रोग सलाह और स्थानीय कृषि केंद्र से मार्गदर्शन लें।',
      },
    },
  },
  {
    id: 'groundnut_rust',
    crop: 'groundnut',
    scientificName: 'Puccinia arachidis',
    title: { en: 'Groundnut Rust', mr: 'शेंगदाणा तांबेरा रोग', hi: 'मूंगफली रस्ट / तांबेरा' },
    aliases: ['groundnut rust', 'rust', 'तांबेरा', 'तांबेर', 'रस्ट', 'गेरुआ', 'tambera'],
    sections: {
      symptoms: {
        en: 'Orange-brown pustules form on leaf undersides and leaves may yellow or fall.',
        mr: 'पानांच्या खालच्या बाजूला नारिंगी-तपकिरी फोड येतात आणि पाने पिवळी पडून गळतात.',
        hi: 'पत्ती की निचली सतह पर नारंगी-भूरे दाने बनते हैं और पत्तियाँ पीली पड़कर गिर सकती हैं।',
      },
      causes: {
        en: 'A wind-dispersed fungus that spreads under warm, humid conditions.',
        mr: 'वाऱ्याद्वारे पसरणारी बुरशी उबदार व दमट परिस्थितीत वेगाने पसरते.',
        hi: 'यह हवा से फैलने वाली फफूंद गर्म और नम मौसम में फैलती है।',
      },
      prevention: {
        en: 'Grow tolerant varieties where available and monitor nearby fields.',
        mr: 'उपलब्ध असल्यास सहनशील वाण लावा आणि शेजारील शेतांवर लक्ष ठेवा.',
        hi: 'उपलब्ध हो तो सहनशील किस्में उगाएँ और आसपास के खेतों की निगरानी करें।',
      },
      treatment: {
        en: 'Consult local Krishi Kendra crop advisors if rust appears early or spreads quickly.',
        mr: 'तांबेरा लवकर दिसल्यास किंवा वेगाने पसरत असल्यास स्थानिक कृषी केंद्राचा सल्ला घ्या.',
        hi: 'यदि रस्ट जल्दी दिखे या तेजी से फैले तो स्थानीय कृषि केंद्र से सलाह लें।',
      },
    },
  },
]

function normalizeKnowledgeLabel(value) {
  return String(value || '')
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[^a-z0-9\u0900-\u097f]+/g, ' ')
    .trim()
    .replace(/\s+/g, ' ')
}

function normalizeDiseaseLabel(value) {
  return normalizeKnowledgeLabel(String(value || '').replace(/\s*\([^)]*\)/g, ''))
}

export function findDiseaseKnowledge(crop, diseaseName, scientificName = '') {
  const normalizedCrop = normalizeKnowledgeLabel(crop)
  const cropId = Object.entries(CROP_ALIASES).find(([id, aliases]) =>
    [id, ...aliases].some((alias) => normalizeKnowledgeLabel(alias) === normalizedCrop)
  )?.[0]
  if (!cropId) return null

  const resolvedEntries = [diseaseName, scientificName]
    .map(normalizeDiseaseLabel)
    .filter(Boolean)
    .map((name) => DISEASE_CATALOG.find((entry) => {
      if (entry.crop !== cropId) return false
      const labels = [...Object.values(entry.title), entry.scientificName, ...(entry.aliases || [])]
        .map(normalizeDiseaseLabel)
      return labels.includes(name)
    }))
    .filter(Boolean)
  const uniqueEntries = [...new Set(resolvedEntries)]

  return uniqueEntries.length === 1 ? uniqueEntries[0] : null
}

const AMBIGUOUS_DISEASE_GROUPS = [
  {
    id: 'early_blight',
    aliases: ['early blight', 'earlyblight', 'alternaria solani', 'अगेती करपा', 'अगेती झुलसा', 'लवकर येणारा करपा', 'लवकर येणाऱ्या करप'],
    label: { en: 'Early Blight', mr: 'लवकर येणारा करपा', hi: 'अगेती झुलसा' },
    crops: ['tomato', 'potato'],
  },
  {
    id: 'late_blight',
    aliases: ['late blight', 'lateblight', 'phytophthora infestans', 'उशिरा येणारा करपा', 'उशिरा येणाऱ्या करप', 'पछेती करपा', 'पछेती झुलसा'],
    label: { en: 'Late Blight', mr: 'उशिरा येणारा करपा', hi: 'पछेती झुलसा' },
    crops: ['tomato', 'potato'],
  },
  {
    id: 'powdery_mildew',
    aliases: ['powdery mildew', 'mildew', 'भुरी', 'भूरी', 'चूर्णिल आसिता', 'पाउडरी मिल्ड्यू', 'bhuri'],
    label: { en: 'Powdery Mildew', mr: 'भुरी रोग', hi: 'चूर्णिल आसिता' },
    crops: ['chilli', 'wheat', 'grapes'],
  },
  {
    id: 'downy_mildew',
    aliases: ['downy mildew', 'केवडा', 'केवड', 'डाउनी मिल्ड्यू', 'तुलासिता', 'kevda'],
    label: { en: 'Downy Mildew', mr: 'केवडा रोग', hi: 'डाउनी मिल्ड्यू' },
    crops: ['onion', 'maize', 'grapes'],
  },
  {
    id: 'leaf_curl',
    aliases: ['leaf curl', 'leafcurl', 'curl virus', 'yellow leaf curl', 'चुरडा', 'मुरडा', 'चुरडा-मुरडा', 'पत्ती मरोड़', 'पर्ण कुंचन', 'churda', 'murda'],
    label: { en: 'Leaf Curl', mr: 'चुरडा-मुरडा रोग', hi: 'पत्ती मरोड़ रोग' },
    crops: ['tomato', 'chilli', 'cotton'],
  },
  {
    id: 'anthracnose',
    aliases: ['anthracnose', 'एन्थ्रेक्नोज'],
    label: { en: 'Anthracnose', mr: 'अँथ्रॅकनोज', hi: 'एन्थ्रेक्नोज' },
    crops: ['chilli', 'grapes'],
  },
  {
    id: 'bacterial_wilt',
    aliases: ['bacterial wilt', 'wilt', 'मर रोग', 'जीवाणु मुरझान', 'उकठा', 'uktha'],
    label: { en: 'Wilt', mr: 'मर रोग', hi: 'मुरझान / उकठा' },
    crops: ['brinjal', 'banana'],
  },
  {
    id: 'rust',
    aliases: ['rust', 'तांबेरा', 'तांबेर', 'गेरुआ', 'रतुआ', 'tambera'],
    label: { en: 'Rust', mr: 'तांबेरा रोग', hi: 'गेरुआ / रतुआ' },
    crops: ['wheat', 'soybean', 'groundnut'],
  },
  {
    id: 'smut',
    aliases: ['smut', 'काजळी', 'काजळ', 'कंडुआ', 'kajli'],
    label: { en: 'Smut', mr: 'काजळी रोग', hi: 'कंडुआ रोग' },
    crops: ['wheat', 'sugarcane'],
  },
  {
    id: 'blight',
    aliases: ['blight', 'करपा', 'करप', 'झुलसा', 'झुलस', 'karpa', 'jhulsa'],
    label: { en: 'Blight', mr: 'करपा रोग', hi: 'झुलसा रोग' },
    crops: ['tomato', 'potato', 'cotton', 'rice', 'onion', 'maize'],
  },
]

const INTENT_HEADERS = {
  symptoms: { en: 'Symptoms', mr: 'लक्षणे', hi: 'लक्षण' },
  causes: { en: 'Causes', mr: 'कारणे', hi: 'कारण' },
  prevention: { en: 'Prevention', mr: 'प्रतिबंध व काळजी', hi: 'बचाव व रोकथाम' },
  treatment: { en: 'Treatment & Remedies', mr: 'उपचार व उपाय', hi: 'उपचार व उपाय' },
  management: { en: 'Disease Management', mr: 'रोग व्यवस्थापन', hi: 'रोग प्रबंधन' },
}

export function formatDiseaseReply(entry, intent = 'management', language = 'en') {
  const lang = ['mr', 'hi', 'en'].includes(language) ? language : 'en'
  const title = entry.title[lang] || entry.title.en
  const sci = entry.scientificName ? ` (${entry.scientificName})` : ''
  const header = INTENT_HEADERS[intent]?.[lang] || INTENT_HEADERS.management.en

  if (intent === 'treatment') {
    const safeTreatment = {
      en: 'I cannot recommend a pesticide or dose from this guide. Confirm the diagnosis with a local agricultural adviser and follow only current local product-label directions.',
      mr: 'या मार्गदर्शकावरून कीटकनाशक किंवा मात्रा सुचवता येत नाही. स्थानिक कृषी तज्ज्ञांकडून निदानाची खात्री करा आणि सध्याच्या उत्पादनाच्या लेबलावरील सूचनांचे पालन करा.',
      hi: 'इस गाइड से कीटनाशक या मात्रा की सलाह नहीं दी जा सकती। स्थानीय कृषि सलाहकार से निदान की पुष्टि करें और उत्पाद के वर्तमान लेबल का पालन करें।',
    }[lang]
    return `${title}${sci} — ${header}: ${safeTreatment}`
  }

  if (intent === 'symptoms' || intent === 'causes' || intent === 'prevention') {
    const body = entry.sections[intent]?.[lang] || entry.sections[intent]?.en
    return `${title}${sci} — ${header}: ${body}`
  }

  const s = entry.sections.symptoms[lang] || entry.sections.symptoms.en
  const p = entry.sections.prevention[lang] || entry.sections.prevention.en
  return `${title}${sci} — ${header}:\n• ${INTENT_HEADERS.symptoms[lang]}: ${s}\n• ${INTENT_HEADERS.prevention[lang]}: ${p}`
}

export function buildAmbiguousCropReply(group, intent, language = 'en') {
  const lang = ['mr', 'hi', 'en'].includes(language) ? language : 'en'
  const diseaseName = group.label[lang] || group.label.en
  const cropList = group.crops.map((c) => CROP_LABELS[c]?.[lang] || c).join(', ')

  if (lang === 'mr') {
    return `${diseaseName} हा रोग अनेक पिकांवर होऊ शकतो (${cropList}). कृपया तुम्ही कोणत्या पिकाबद्दल विचारत आहात ते सांगा आणि पानांवरील लक्षणे (डागांचा रंग, आकार किंवा पावडर) स्पष्ट करा, म्हणजे मी त्या पिकासाठी नेमके ${INTENT_HEADERS[intent]?.mr || 'मार्गदर्शन'} देऊ शकेन.`
  }
  if (lang === 'hi') {
    return `${diseaseName} कई फसलों में हो सकता है (${cropList})। कृपया बताएं कि आप किस फसल के बारे में पूछ रहे हैं और पत्तियों पर लक्षण (धब्बों का रंग, आकार या पाउडर) स्पष्ट करें, ताकि मैं उसी फसल के अनुसार सटीक ${INTENT_HEADERS[intent]?.hi || 'सलाह'} दे सकूँ।`
  }
  return `${diseaseName} affects multiple crops in our dataset (${cropList}). Which crop are you growing, and what symptoms do you see on the leaves or plant? Once you share the crop name, I can give ${intent === 'management' ? 'disease-specific guidance' : `the specific ${intent}`} for that crop.`
}

export function buildUnknownDiseaseClarification(mentionedCrops, language = 'en') {
  const lang = ['mr', 'hi', 'en'].includes(language) ? language : 'en'

  if (mentionedCrops && mentionedCrops.size > 0) {
    const cropId = [...mentionedCrops][0]
    const cropName = CROP_LABELS[cropId]?.[lang] || cropId
    const available = DISEASE_CATALOG.filter((d) => d.crop === cropId).map((d) => d.title[lang] || d.title.en)
    const availableText = available.join(', ')

    if (lang === 'mr') {
      return `माझ्याकडे ${cropName} पिकातील या विशिष्ट रोगाची प्रमाणित माहिती डेटासेटमध्ये उपलब्ध नाही. सध्या आमच्या ${cropName} मार्गदर्शकात या रोगांची माहिती आहे: ${availableText}. कृपया रोगाचे अचूक नाव तपासा किंवा पानांवरील लक्षणे (उदा. डाग, पांढरी भुकटी, पाने गुंडाळणे) सांगा, किंवा स्पष्ट फोटोंसह स्थानिक कृषी केंद्राशी संपर्क साधा.`
    }
    if (lang === 'hi') {
      return `मेरे पास ${cropName} की इस विशेष बीमारी की सत्यापित जानकारी डेटासेट में उपलब्ध नहीं है। हमारी ${cropName} गाइड में अभी ये रोग शामिल हैं: ${availableText}। कृपया रोग का सही नाम स्पष्ट करें या पत्तियों के लक्षण (जैसे धब्बे, सफेद पाउडर, पत्ती मुड़ना) बताएं, या स्पष्ट फोटो लेकर स्थानीय कृषि केंद्र से संपर्क करें।`
    }
    return `I do not have verified dataset information for that specific ${cropName} disease, so I will not guess a remedy. In our ${cropName} dataset, I can answer about: ${availableText}. Could you confirm the disease name or describe the symptoms (spots, powder, wilting, curling), or share clear photos with your local Krishi Kendra?`
  }

  if (lang === 'mr') {
    return `या रोगाची प्रमाणित माहिती माझ्या शेतीमित्र डेटासेटमध्ये उपलब्ध नाही, त्यामुळे मी चुकीचा उपाय सुचवू शकत नाही. कृपया पिकाचे नाव (उदा. टोमॅटो, बटाटा, कापूस, भात, गहू, मिरची, द्राक्ष, केळी) आणि पानांवरील लक्षणे सांगा, किंवा स्थानिक कृषी केंद्राशी संपर्क साधा.`
  }
  if (lang === 'hi') {
    return `इस रोग की सत्यापित जानकारी मेरे शेतीमित्र डेटासेट में उपलब्ध नहीं है, इसलिए मैं गलत उपचार नहीं बताऊँगा। कृपया फसल का नाम (जैसे टमाटर, आलू, कपास, धान, गेहूं, मिर्च, अंगूर, केला) और लक्षण स्पष्ट करें, या स्थानीय कृषि केंद्र से संपर्क करें।`
  }
  return `I do not have verified information for this disease or crop in the ShetiMitra dataset, so I cannot provide a specific remedy without risking incorrect advice. Please tell me the crop name (for example Tomato, Potato, Cotton, Rice, Wheat, Chilli, Grapes, or Banana) and the visible symptoms, or consult your local Krishi Kendra with clear photos.`
}

export function matchDiseaseAdvisory(text = '', language = 'en') {
  const lang = ['mr', 'hi', 'en'].includes(language) ? language : 'en'
  const normalized = (text || '').toLowerCase().trim()
  if (!normalized) return null

  const mentionedCrops = detectCrops(normalized)
  const intent = detectQuestionIntent(normalized)

  // Check if a known crop has a general blight mention (e.g. "potato blight", "tomato blight")
  const hasBlightWord = ['blight', 'करपा', 'करप', 'झुलसा', 'झुलस', 'karpa', 'jhulsa'].some((w) =>
    matchesMarker(normalized, w)
  )

  let bestMatch = null
  let bestScore = 0

  for (const entry of DISEASE_CATALOG) {
    const matchedAliases = entry.aliases.filter((alias) => matchesMarker(normalized, alias))
    if (matchedAliases.length === 0) continue

    const longestAlias = Math.max(...matchedAliases.map((a) => a.length))
    const hasMultiWord = matchedAliases.some((a) => a.includes(' '))
    let score = 40 + longestAlias + (hasMultiWord ? 25 : 0) + (matchedAliases.length - 1) * 10

    if (mentionedCrops.size > 0) {
      if (mentionedCrops.has(entry.crop)) {
        score += 120
      } else {
        score -= 200
      }
    }

    if (score > bestScore) {
      bestScore = score
      bestMatch = entry
    }
  }

  // If no crop was mentioned, check if the disease belongs to multiple crops (ambiguous!)
  if (mentionedCrops.size === 0) {
    const matchedAmbiguous = AMBIGUOUS_DISEASE_GROUPS.find((group) =>
      group.aliases.some((alias) => matchesMarker(normalized, alias))
    )
    if (matchedAmbiguous) {
      return {
        type: 'ambiguous_crop',
        id: `ambiguous_${matchedAmbiguous.id}`,
        intent,
        reply: buildAmbiguousCropReply(matchedAmbiguous, intent, lang),
      }
    }
  }

  if (bestMatch) {
    return {
      type: 'disease',
      id: bestMatch.id,
      crop: bestMatch.crop,
      intent,
      reply: formatDiseaseReply(bestMatch, intent, lang),
    }
  }

  // If user asked about blight for tomato/potato specifically without early/late
  if (hasBlightWord && (mentionedCrops.has('tomato') || mentionedCrops.has('potato'))) {
    const cropKey = mentionedCrops.has('tomato') ? 'tomato' : 'potato'
    const cropLabel = CROP_LABELS[cropKey][lang]
    const reply =
      lang === 'mr'
        ? `${cropLabel} मध्ये 'लवकर येणारा करपा' आणि 'उशिरा येणारा करपा' असे दोन वेगवेगळे रोग असतात. कृपया लक्षणे स्पष्ट करा: खालच्या पानांवर वर्तुळाकार कोरडे डाग आहेत (लवकर येणारा करपा) की थंड-दमट हवामानात पाणचट काळे चट्टे व पानाखाली पांढरी बुरशी आहे (उशिरा येणारा करपा)?`
        : lang === 'hi'
        ? `${cropLabel} में 'अगेती झुलसा' और 'पछेती झुलसा' दो अलग रोग होते हैं। कृपया स्पष्ट करें: क्या निचली पत्तियों पर छल्लेदार सूखे भूरे धब्बे हैं (अगेती झुलसा), या ठंडे-नम मौसम में पानी से भीगे काले धब्बे व नीचे सफेद फफूंद है (पछेती झुलसा)?`
        : `${cropLabel} can suffer from either Early Blight (dry brown concentric target-ring spots on older lower leaves) or Late Blight (fast-spreading water-soaked dark patches with white mold underneath in cool, wet weather). Which symptoms do you see so I can give the exact ${intent} guidance?`
    return {
      type: 'ambiguous_blight',
      id: `ambiguous_${cropKey}_blight`,
      crop: cropKey,
      intent,
      reply,
    }
  }

  return null
}
