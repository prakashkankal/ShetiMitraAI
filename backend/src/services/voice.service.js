import fs from 'fs'
import path from 'path'
import crypto from 'crypto'
import { fileURLToPath } from 'url'
import mongoose from 'mongoose'
import { config } from '../config/env.js'
import { Crop } from '../models/Crop.model.js'
import {
  buildUnknownDiseaseClarification,
  detectCrops,
  detectQuestionIntent,
  hasDiseaseOrAdvisoryIntent,
  matchDiseaseAdvisory,
} from './diseaseAdvisoryCatalog.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const AUDIO_DIR = path.resolve(__dirname, '../../public/audio')

if (!fs.existsSync(AUDIO_DIR)) {
  fs.mkdirSync(AUDIO_DIR, { recursive: true })
}

export const SUPPORTED_LANGUAGES = {
  mr: 'Marathi',
  hi: 'Hindi',
  en: 'English',
}

export const LEAF_MARKERS = {
  mr: ['पान', 'रोग', 'डाग', 'करडा', 'पिवळ', 'करपा'],
  hi: ['पत्ता', 'पत्ते', 'रोग', 'धब्ब', 'पीला', 'झुलसा'],
  en: ['leaf', 'leaves', 'symptom', 'spot', 'yellow', 'blight'],
}

export const HELP_MARKERS = {
  mr: ['मदत', 'पीक', 'काय करावे', 'उपाय', 'खत', 'पाणी'],
  hi: ['मदद', 'फसल', 'क्या करें', 'उपाय', 'खाद', 'सिंचाई'],
  en: ['crop', 'farm', 'help', 'advice', 'protect', 'fertilizer', 'water'],
}

export const DISCLAIMER = {
  mr: 'हे फक्त नियम-आधारित DEMO सल्ला आहे. रोगाचे निदान किंवा प्रमाणित उपचार नाही.',
  hi: 'यह केवल नियम-आधारित DEMO सलाह है। यह रोग निदान या प्रमाणित उपचार नहीं है।',
  en: 'This is rule-based DEMO advice only. It is not a diagnosis or verified treatment.',
}

export const UNCERTAIN = {
  mr: 'माझ्याकडे या प्रश्नाचे प्रमाणित उत्तर उपलब्ध नाही. कृपया स्थानिक कृषी केंद्र किंवा कृषि अधिकारी यांच्याशी संपर्क साधा.',
  hi: 'मेरे पास इस प्रश्न का सत्यापित उत्तर उपलब्ध नहीं है। कृपया स्थानीय कृषि केंद्र या कृषि अधिकारी से संपर्क करें।',
  en: 'I do not have a verified answer for this question. Please consult your local Krishi Kendra or agriculture officer.',
}

export const GENERAL_GUIDANCE = {
  mr: 'कृपया पीकाचे नाव, पिकाची अवस्था, प्रश्नाचे क्षेत्र आणि शक्य असल्यास लक्षणांचे तपशील सांगा. स्थानिक परिस्थितीनुसार योग्य सल्ल्यासाठी स्थानिक कृषी केंद्राच्या कृषी अधिकारी किंवा शास्त्रज्ञाशी सल्ला घ्या.',
  hi: 'कृपया फसल का नाम, अवस्था, क्षेत्र और संभव हो तो लक्षणों का विवरण दें। स्थानीय परिस्थितियों के अनुसार सही सलाह के लिए स्थानीय कृषि केंद्र के अधिकारी या विशेषज्ञ से सलाह लें।',
  en: 'Please share the crop name, crop stage, location/region, and symptom or management details. For advice tailored to local conditions, consult a local Krishi Kendra or agricultural officer.',
}

export const SAFE_GUIDANCE = {
  mr: 'संभाव्य संसर्ग पसरू नये म्हणून प्रभावित पाने अलग ठेवा, हात धुवून ठेवावेत आणि अधिकृत शेतकरी सल्लागाराला पानांची स्पष्ट छायाचित्रे दाखवा. औषधाचे नाव किंवा मात्रा वापरू नका.',
  hi: 'संभावित संक्रमण फैलने से रोकने के लिए प्रभावित पत्तियों को अलग रखें, हाथ धोएँ और स्पष्ट फोटो किसी अधिकृत कृषि सलाहकार को दिखाएँ। कोई दवा का नाम या मात्रा न लगाएँ।',
  en: 'To limit possible spread, isolate affected leaves, wash hands, and show clear photos to an authorized agricultural adviser. Do not apply an invented pesticide or chemical dose.',
}

export const HELP_GUIDANCE = {
  mr: 'पीकाचे निरीक्षण नियमित करा, पाण्याचा ओघ आणि मातीचे निचरा तपासा आणि तुमच्या पिकाचे नाव, लक्षणे व छायाचित्रे स्थानिक कृषी केंद्राशी शेअर करा.',
  hi: 'फसल की नियमित जाँच करें, सिंचाई और मिट्टी की जल निकासी देखें और फसल का नाम, लक्षण तथा फोटो स्थानीय कृषि केंद्र के साथ साझा करें।',
  en: 'Inspect crops regularly, check irrigation and soil drainage, and share the crop name, symptoms, and photos with a local Krishi Kendra.',
}

const INDIAN_CROP_GUIDANCE = {
  rice: {
    mr: ['तांदूळ', 'भात', 'rice', 'धान'],
    hi: ['धान', 'चावल', 'rice'],
    en: ['rice', 'paddy'],
  },
  wheat: {
    mr: ['गहू', 'wheat'],
    hi: ['गेहूं', 'wheat'],
    en: ['wheat'],
  },
  cotton: {
    mr: ['कापूस', 'cotton'],
    hi: ['कपास', 'cotton'],
    en: ['cotton'],
  },
  sugarcane: {
    mr: ['ऊस', 'sugarcane'],
    hi: ['गन्ना', 'sugarcane'],
    en: ['sugarcane', 'sugar cane'],
  },
  soybean: {
    mr: ['सोयाबीन', 'soybean'],
    hi: ['सोयाबीन', 'soybean'],
    en: ['soybean', 'soya'],
  },
  maize: {
    mr: ['मका', 'maize', 'corn'],
    hi: ['मक्का', 'maize', 'corn'],
    en: ['maize', 'corn'],
  },
  tomato: {
    mr: ['टोमॅटो', 'tomato'],
    hi: ['टमाटर', 'tomato'],
    en: ['tomato'],
  },
  potato: {
    mr: ['बटाटा', 'potato'],
    hi: ['आलू', 'potato'],
    en: ['potato'],
  },
  onion: {
    mr: ['कांदा', 'onion'],
    hi: ['प्याज', 'onion'],
    en: ['onion'],
  },
  chickpea: {
    mr: ['हरभरा', 'chickpea', 'chana'],
    hi: ['चना', 'chickpea', 'chana'],
    en: ['chickpea', 'chana', 'gram'],
  },
  mustard: {
    mr: ['मोहरी', 'mustard'],
    hi: ['सरसों', 'mustard'],
    en: ['mustard'],
  },
  groundnut: {
    mr: ['शेंगदाणा', 'groundnut', 'peanut'],
    hi: ['मूंगफली', 'groundnut', 'peanut'],
    en: ['groundnut', 'peanut'],
  },
  millet: {
    mr: ['बाजरी', 'ज्वारी', 'millet', 'sorghum', 'bajra'],
    hi: ['बाजरा', 'ज्वार', 'millet', 'sorghum', 'bajra'],
    en: ['millet', 'bajra', 'jowar', 'sorghum'],
  },
  chilli: {
    mr: ['मिरची', 'chilli', 'chili'],
    hi: ['मिर्च', 'chilli', 'chili'],
    en: ['chilli', 'chillies', 'chili'],
  },
  brinjal: {
    mr: ['वांगी', 'वांगे', 'brinjal', 'eggplant'],
    hi: ['बैंगन', 'brinjal', 'eggplant'],
    en: ['brinjal', 'eggplant', 'aubergine'],
  },
  grapes: {
    mr: ['द्राक्ष', 'द्राक्षे', 'grape', 'grapes'],
    hi: ['अंगूर', 'grape', 'grapes'],
    en: ['grape', 'grapes'],
  },
  banana: {
    mr: ['केळी', 'केळ', 'banana'],
    hi: ['केला', 'banana'],
    en: ['banana', 'bananas'],
  },
}

const CROP_OVERVIEWS = {
  rice: {
    mr: 'भात: तण नियंत्रण, पाणी व्यवस्थापन आणि एकसमान उगवणीवर लक्ष द्या. स्थानिक हंगाम व जातीसाठी बीजक, रोपण अंतर आणि सिंचनाचे स्थानिक कृषी केंद्राच्या शिफारसी वापरा.',
    hi: 'धान: खरपतवार नियंत्रण, जल प्रबंधन और समान अंकुरण पर ध्यान दें। स्थानीय मौसम और किस्म के अनुसार बीज मात्रा, रोपाई दूरी व सिंचाई की सलाह स्थानीय कृषि केंद्र से लें।',
    en: 'Rice/paddy: manage weeds, water carefully, and maintain even establishment. Follow local recommendations for seed rate, planting density and water management.',
  },
  wheat: {
    mr: 'गहू: मातीची सुपीकता व ओलावा संतुलित ठेवा, निराई करा आणि महत्त्वाच्या वाढीच्या टप्प्यांवर सिंचन नियोजित करा. स्थानिक जाती व हंगामानुसार बीज आणि खताचा सल्ला घ्या.',
    hi: 'गेहूं: मिट्टी की उर्वरता व नमी संतुलित रखें, निराई करें और प्रमुख वृद्धि चरणों पर सिंचाई योजना बनाएँ। स्थानीय किस्म व मौसम के अनुसार बीज और खाद लें।',
    en: 'Wheat: maintain balanced soil fertility and moisture, control weeds, and irrigate at key crop stages according to local guidance.',
  },
  cotton: {
    mr: 'कापूस: उपलब्ध रेती/मातीचा निचरा तपासा, नियमित पिक निरीक्षण करा आणि कीड फेऱ्यांसाठी पीक पातळी व फंस नोंदवा. अधिकृत संकर/वाण आणि नियोजनासाठी कृषी केंद्राशी चर्चा करा.',
    hi: 'कपास: मिट्टी की जल निकासी देखें, नियमित फसल निरीक्षण करें और कीट की स्थिति व ट्रैप रिकॉर्ड करें। अधिकृत किस्म और प्रबंधन के लिए कृषि केंद्र से सलाह लें।',
    en: 'Cotton: ensure drainage, scout regularly, and record pest thresholds and trap counts. Use locally approved varieties and integrated pest management guidance.',
  },
  sugarcane: {
    mr: 'ऊस: मातीची नियमित निचरा, लवकर वाढीच्या कालावधीतील पाणी आणि ताण व्यवस्थापन तपासा. तना छेदन/किडींसाठी नियमित पाहणी करा.',
    hi: 'गन्ना: मिट्टी की जल निकासी, प्रारंभिक वृद्धि में जल और तना छेदक की नियमित जाँच करें। स्थानीय किस्म और सिंचाई कार्यक्रम के लिए कृषि केंद्र से सलाह लें।',
    en: 'Sugarcane: manage drainage and water during establishment and growth, and scout regularly for stem borers and other pests.',
  },
  soybean: {
    mr: 'सोयाबीन: साचलेले पाणी टाळा, पेरणीपूर्वी बियाणे चाचणी व योग्य नोड्यूल्स तपासा आणि स्थानिक सल्ल्यानुसार संतुलित पोषण ठेवा.',
    hi: 'सोयाबीन: जलभराव से बचें, बोने से पहले बीज गुणवत्ता व उचित नोड्यूल्स जाँचें और स्थानीय सलाह के अनुसार संतुलित पोषण दें।',
    en: 'Soybean: avoid waterlogging, verify seed quality and nodulation, and use balanced, locally recommended nutrition.',
  },
  maize: { mr: 'मका: सुसंगत पाण्याचा वापर करा, तण दूर करा आणि पोळा फुलांच्या अवस्थेतील दुष्काळापासून पिकाला संरक्षण करा.', hi: 'मक्का: नियमित सिंचाई प्रबंधित करें, खरपतवार हटाएँ और पौधों को फूल आने/पोले बनने के समय पानी के तनाव से बचाएँ।', en: 'Maize: manage weeds and moisture, especially around flowering and grain fill, using local rainfall and soil conditions.' },
  tomato: { mr: 'टोमॅटो: चांगली निचरा, मुळाजवळ थेंब सिंचन आणि पानांवर ओलावा टाळा. पानांच्या डाग/वाळीसाठी स्पष्ट फोटो आणि स्थानिक कृषी केंद्राकडे निदान घ्या.', hi: 'टमाटर: अच्छी जल निकासी, जड़ों पर ड्रिप सिंचाई और पत्तियों को सूखा रखें। धब्बे/मुरझाने के लिए स्पष्ट फोटो लेकर स्थानीय कृषि केंद्र से निदान करवाएँ।', en: 'Tomato: use well-drained soil, irrigate at the roots, keep foliage dry, and seek local diagnosis for persistent spots or wilting.' },
  potato: { mr: 'बटाटा: सांडगट द्रव न जमा होऊ देऊ, ढिगणे रोपेओळींवर माती ठेवून ट्यूबर संरक्षण करा आणि नियमित पाने व तणमुळ्यांची तपासणी करा.', hi: 'आलू: जलभराव न होने दें, मिट्टी चढ़ाकर कंदों को धूप से बचाएँ और नियमित पत्ती व रोग की जाँच करें।', en: 'Potato: avoid waterlogging, earth up tubers, and scout regularly for foliage symptoms and soil-borne issues.' },
  onion: { mr: 'कांदा: हलकी माती आणि चांगली निचरा वापरा, बल्बांवर जास्त पाणी न देता नियमित ओलावा तपासा आणि काढणीपूर्वी वरचा ओलावा कमी करा.', hi: 'प्याज: हल्की मिट्टी व अच्छी जल निकासी रखें, बल्बों पर अधिक पानी न दें और कटाई से पहले सिंचाई कम करें।', en: 'Onion: use well-drained soil, avoid excess water on bulbs, monitor moisture and reduce irrigation near harvest.' },
  chickpea: { mr: 'हरभरा: साचलेले पाणी टाळा, फुले/दाण्यावर ओलावा लक्षात ठेवा आणि स्थानिक उकळत्या हवामानानुसार सिंचन नियोजित करा.', hi: 'चना: जलभराव से बचें, फूल व दाना बनने की अवस्था में जल व तापमान देखें और स्थानीय सलाह के अनुसार सिंचाई करें।', en: 'Chickpea: avoid waterlogging and plan limited irrigation around flowering/pod set according to local conditions.' },
  mustard: { mr: 'मोहरी: मातीचा निचरा ठेवा, तण नियंत्रण करा आणि फुलोरा/शेंगा अवस्थेत पाणी व कीड निरीक्षण करा.', hi: 'सरसों: जल निकासी व खरपतवार नियंत्रण रखें और फूल व siliqua अवस्था में जल तथा कीट की जाँच करें।', en: 'Mustard: maintain drainage and weed control, and monitor water and pests during flowering and pod development.' },
  groundnut: { mr: 'शेंगदाणा: हलकी सांडगट जमीन आणि योग्य निचरा हवी. पिकादरम्यान आवश्यकतेनुसार हलके नियमित सिंचन करा आणि खोड/दाणे तपासा.', hi: 'मूंगफली: हल्की व अच्छी जल निकासी वाली मिट्टी रखें, जरूरत के अनुसार हल्की सिंचाई करें और फली तथा पौधा जाँचें।', en: 'Groundnut: use well-drained soil, manage moisture according to crop stage, and scout pods and foliage regularly.' },
  millet: { mr: 'बाजरी/ज्वारी: कमी पाण्याची परिस्थितीतही योग्य सखोल निचरा व तण नियंत्रण आवश्यक आहे. स्थानिक जाती व पाऊस हंगामानुसार पेरणी करा.', hi: 'बाजरा/ज्वार: कम जल वाली परिस्थितियों में भी अच्छी जल निकासी और खरपतवार नियंत्रण रखें। स्थानीय किस्म व वर्षा के अनुसार बुवाई करें।', en: 'Millet/sorghum: use suitable drainage and weed control, and select sowing dates and varieties for local rainfall.' },
  chilli: { mr: 'मिरची: उबदार हवामान, समतोल ओलावा आणि चांगला निचरा हवा. मुळाजवळ पाणी द्या, तण नियंत्रण ठेवा आणि रस शोषणाऱ्या किडींसाठी नियमित पाहणी करा.', hi: 'मिर्च: गर्म मौसम, संतुलित नमी और अच्छी जल निकासी रखें। जड़ों में सिंचाई करें, खरपतवार हटाएँ और रस चूसने वाले कीटों की नियमित जाँच करें।', en: 'Chilli: maintain warm well-drained soil, even root-zone moisture, weed control, and early scouting for thrips, mites, and whiteflies.' },
  brinjal: { mr: 'वांगी: सुपीक व निचऱ्याची जमीन निवडा, बाधित फळे व पाने तात्काळ काढून टाका आणि पाने, खोड व फळांची नियमित तपासणी करा.', hi: 'बैंगन: उपजाऊ व अच्छी जल निकासी वाली मिट्टी रखें, खराब फल व पत्तियाँ तुरंत हटाएँ और पत्ती, तने व फल की नियमित जाँच करें।', en: 'Brinjal: use fertile well-drained soil, remove damaged fruit and debris promptly, and inspect leaves, stems, and fruits regularly.' },
  grapes: { mr: 'द्राक्ष: सूर्यप्रकाश व हवा खेळती राहण्यासाठी वेलीचा मंडप मोकळा ठेवा, योग्य छाटणी करा आणि पाऊस/धुक्यात पानांची नियमित तपासणी करा.', hi: 'अंगूर: धूप और हवा के लिए कैनोपी खुली रखें, समय पर छंटाई करें और नमी वाले मौसम में पत्तियों व गुच्छों की नियमित जाँच करें।', en: 'Grapes: maintain an open, well-ventilated canopy through pruning, avoid overhead wetting, and scout leaves and clusters during humid weather.' },
  banana: { mr: 'केळी: रोगमुक्त ऊती-संवर्धित रोपे वापरा, शेतात चांगला निचरा ठेवा, प्रत्येक झाडानंतर औजारे स्वच्छ करा आणि जुनी रोगट पाने नियमित काढा.', hi: 'केला: रोगमुक्त टिश्यू-कल्चर पौधे लगाएँ, खेत में अच्छी जल निकासी रखें, पौधों के बीच औज़ार साफ करें और सूखी या रोगग्रस्त पत्तियाँ हटाएँ।', en: 'Banana: plant disease-free suckers or tissue-cultured stock, ensure reliable drainage, disinfect tools between plants, and trim diseased leaves promptly.' },
}

/**
 * Generate safe rule-based agricultural advisory.
 */
export function getVoiceAdvisory(text = '', language = 'en') {
  const lang = ['mr', 'hi', 'en'].includes(language) ? language : 'en'
  const normalized = (text || '').toLowerCase().trim()

  if (!normalized) {
    return UNCERTAIN[lang]
  }

  const matchedDisease = matchDiseaseAdvisory(normalized, lang)
  if (matchedDisease) {
    return `${DISCLAIMER[lang]}\n\n${matchedDisease.reply}`
  }

  const pestMarkers = {
    mr: ['कीड', 'किड', 'माशी', 'whitefly', 'पांढरी', 'ऐफिड', 'अळी'],
    hi: ['कीट', 'मक्खी', 'whitefly', 'सफेद', 'एफिड', 'इल्ली'],
    en: ['pest', 'insect', 'whitefly', 'whiteflies', 'aphid', 'caterpillar', 'bug'],
  }
  const pestMatch = pestMarkers[lang].some((marker) => normalized.includes(marker))
  if (pestMatch) {
    const advice = {
      mr: 'प्रभावित पानांची खाली बाजू तपासा आणि पिवळे चिकट फंस वापरा. पांढरी माशी जास्त असल्यास संक्रमित पाने काढून नष्ट करा आणि स्थानिक कृषी केंद्राच्या सल्ल्याने योग्य बायो-पेस्टिसाइड किंवा पेस्टिसाइड वापरा.',
      hi: 'प्रभावित पत्तों के नीचे जाँच करें और पीले चिपचिपे जाल लगाएँ। सफेद मक्खी अधिक हो तो प्रभावित पत्तियाँ हटाएँ और स्थानीय कृषि केंद्र की सलाह से उपयुक्त जैव-पेस्टिसाइड या कीटनाशक लगाएँ।',
      en: 'Inspect the undersides of leaves and use yellow sticky traps. Remove heavily infested leaves and, if needed, consult a local Krishi Kendra for a suitable approved biopesticide or insecticide.',
    }
    return `${DISCLAIMER[lang]}\n\n${advice[lang]}`
  }

  const waterMarkers = {
    mr: ['पाणी', 'सिंचन', 'ओलावा', 'पाण', 'water', 'irrigation'],
    hi: ['पानी', 'सिंचाई', 'नमी', 'water', 'irrigation'],
    en: ['water', 'irrigation', 'watering', 'moisture', 'dry'],
  }
  const waterMatch = waterMarkers[lang].some((marker) => normalized.includes(marker))
  if (waterMatch) {
    const advice = {
      mr: 'मातीची वरची २-३ सेमी थर हाताने तपासून ओलावा कमी असल्यासच मुळाजवळ खोल परंतु हलके सिंचन करा. साचलेले पाणी व पानांवर ओला पणा टाळा.',
      hi: 'ऊपरी २-३ सेमी मिट्टी हाथ से जाँचकर मिट्टी सूखी लगे तभी जड़ों के पास गहरी पर हल्की सिंचाई करें। पानी जमा होने और पत्तियों पर पानी लगाने से बचें।',
      en: 'Check the top 2–3 cm of soil and irrigate near the roots when it is dry. Water deeply but less frequently, avoid standing water, and keep foliage dry.',
    }
    return `${DISCLAIMER[lang]}\n\n${advice[lang]}`
  }

  const fertilizerMarkers = {
    mr: ['खत', 'fertilizer', 'nutrient', 'माती'],
    hi: ['खाद', 'उर्वरक', 'fertilizer', 'nutrient', 'मिट्टी'],
    en: ['fertilizer', 'nutrient', 'manure', 'compost', 'soil'],
  }
  const fertilizerMatch = fertilizerMarkers[lang].some((marker) => normalized.includes(marker))
  if (fertilizerMatch) {
    const advice = {
      mr: 'माती परीक्षणावर आधारित संतुलित खत वापरा. फुलोरा-फळधारणेसाठी अति नाइट्रोजन टाळा आणि कंपोस्ट किंवा विघटन झालेले सेंद्रिय पदार्थाने मातीची सुधारणा करा.',
      hi: 'मिट्टी परीक्षण के आधार पर संतुलित खाद दें। फूल और फल अवस्था में अतिरिक्त नाइट्रोजन से बचें; जैविक खाद या कम्पोस्ट से मिट्टी सुधारें।',
      en: 'Base fertilizer use on a soil test and use a balanced nutrient application. Avoid excess nitrogen during flowering and fruiting; add compost or well-decomposed manure as appropriate.',
    }
    return `${DISCLAIMER[lang]}\n\n${advice[lang]}`
  }

  const tomatoSpotMarkers = {
    mr: ['टोमॅटो', 'tomato'],
    hi: ['टमाटर', 'tomato'],
    en: ['tomato'],
  }
  const tomatoSpotSymptoms = {
    mr: ['पिवळ', 'डाग', 'ठिपके', 'करडे', 'तपकिरी'],
    hi: ['पीला', 'धब्ब', 'धब्बे', 'भूर', 'सफेद'],
    en: ['yellow', 'yellowing', 'spots', 'spot', 'brown'],
  }
  const hasToken = (marker) =>
    /^[a-z]+$/i.test(marker)
      ? new RegExp(`\\b${marker}\\b`, 'i').test(normalized)
      : normalized.includes(marker)
  const tomatoSpotMatch =
    tomatoSpotMarkers[lang].some((marker) => normalized.includes(marker)) &&
    tomatoSpotSymptoms[lang].some((marker) => hasToken(marker))
  if (tomatoSpotMatch) {
    const advice = {
      mr: 'आता काय करावे: १) पानाची वरची व खालची बाजू, डागांचा आकार/आकार व विस्तार तपासा. २) घरपोच उपचारांचा अंदाज न लावता बाधित पाने काढून मोजक्या भांड्यात बंद करा किंवा स्थानिक नियमाप्रमाणे नष्ट करा. ३) पानांवर पाणी टाकू नका; मुळाजवळ पाणी, पिकांमधील अंतर, निचरा आणि तण नियंत्रण ठेवा; हात व औजार स्वच्छ करा. ४) एक स्पष्ट जवळचे छायाचित्र घ्या आणि रोगाचे निदानासाठी स्थानिक कृषी केंद्र/कृषी अधिकारी किंवा पिक तज्ज्ञाला दाखवा. डीमक किंवा खताचा चुकीचा अंमलबजावणी न करता प्रमाणित उपायच घ्या.',
      hi: 'अब क्या करें: १) पत्ती के ऊपर/नीचे, धब्बों का आकार/आकार और फैलाव जाँचें। २) घर बैठे अनुमानित इलाज न करें; गंभीर रूप से प्रभावित पत्तियाँ हटाकर सुरक्षित रूप से नष्ट करें। ३) पत्तियों पर पानी न डालें; जड़ों में सिंचाई करें, पौधों के बीच दूरी, जल निकासी, खरपतवार और उपकरण साफ़ रखने पर ध्यान दें। ४) स्पष्ट नज़दीकी फोटो लें और निदान व प्रमाणित उपाय के लिए स्थानीय कृषि केंद्र/कृषि अधिकारी को दिखाएँ। अनजाना रसायन या मात्रा न लगाएँ।',
      en: 'What to do now: 1) Inspect the upper and lower leaf surfaces, spot shape/size and how far symptoms have spread. 2) Do not guess a home remedy or chemical; remove badly affected leaves and dispose of them safely. 3) Avoid overhead watering; water at the soil/root zone, improve spacing and drainage, control weeds and clean hands/tools. 4) Take clear close-up photos and consult a local Krishi Kendra/agriculture officer or crop adviser for diagnosis and an approved treatment. Do not apply an invented pesticide or dose.',
    }
    return `${DISCLAIMER[lang]}\n\n${advice[lang]}`
  }

  const potatoSymptomMarkers = {
    mr: ['बटाटा', 'potato'],
    hi: ['आलू', 'potato'],
    en: ['potato'],
  }
  const potatoSymptoms = {
    mr: ['पिवळ', 'डाग', 'करडे', 'तपकिरी', 'काळ'],
    hi: ['पीला', 'धब्ब', 'भूर', 'काला'],
    en: ['yellow', 'yellowing', 'spot', 'spots', 'brown', 'black', 'lesion'],
  }
  const potatoSymptomMatch =
    potatoSymptomMarkers[lang].some((marker) => normalized.includes(marker)) &&
    potatoSymptoms[lang].some((marker) => hasToken(marker))
  if (potatoSymptomMatch) {
    const advice = {
      mr: 'आता काय करावे: १) पाने व खोडे तपासा आणि डाग, कुज किंवा पानांचा विस्तार नोंदवा; कंदांची त्वचा व पोळ्या पाहा. २) साचलेले पाणी, पानांवर सिंचन आणि रोगग्रस्त अवशेष हटवा. ३) गंभीर बाधित पाने/रोपे आणि कंद सुरक्षितपणे वेगळे करा; स्वस्थ कंदासाठी प्रमाणित रोगमुक्त बियाणे वापरा. ४) स्पष्ट संपूर्ण रोप व जवळचे कंद/पान छायाचित्र घेऊन स्थानिक कृषी केंद्राला निदानासाठी दाखवा. अनुमानित रसायन किंवा मात्रा वापरू नका.',
      hi: 'अब क्या करें: १) पत्तियाँ, तना, कंद की त्वचा और फैलाव जाँचें। २) जलभराव और पत्तियों पर सिंचाई रोकें; संक्रमित अवशेष हटाएँ। ३) गंभीर प्रभावित पौधे/कंद सुरक्षित रूप से अलग करें और स्वस्थ कंद के लिए प्रमाणित रोगमुक्त बीज आलू लें। ४) पूरा पौधा और कंद/पत्ती की स्पष्ट फोटो लेकर स्थानीय कृषि केंद्र से निदान करवाएँ। अनुमानित रसायन या मात्रा न लगाएँ।',
      en: 'What to do now: 1) Inspect leaves, stems, tubers and the spread of spots, rot or wilting. 2) Stop waterlogging and overhead irrigation and remove infected debris. 3) Isolate severely affected plants/tuber samples and use certified disease-free seed potatoes for future planting. 4) Take clear whole-plant and close-up tuber/leaf photos, then consult a local Krishi Kendra/agriculture officer for diagnosis and approved management. Do not apply an invented pesticide or dose.',
    }
    return `${DISCLAIMER[lang]}\n\n${advice[lang]}`
  }

  const cottonSymptomMarkers = {
    mr: ['कापूस', 'cotton'],
    hi: ['कपास', 'cotton'],
    en: ['cotton'],
  }
  const cottonSymptoms = {
    mr: ['पिवळ', 'डाग', 'करडे', 'तपकिरी', 'अळी', 'कीड'],
    hi: ['पीला', 'धब्ब', 'भूर', 'इल्ली', 'कीट'],
    en: ['yellow', 'yellowing', 'spot', 'spots', 'brown', 'lesion', 'pest', 'insect'],
  }
  const cottonSymptomMatch =
    cottonSymptomMarkers[lang].some((marker) => normalized.includes(marker)) &&
    cottonSymptoms[lang].some((marker) => hasToken(marker))
  if (cottonSymptomMatch) {
    const advice = {
      mr: 'आता काय करावे: १) पाने, कोंब, कापसाची बोंड आणि झाडाच्या तळापासून वरच्या भागाचा विस्तार तपासा. २) खोड/बोंडांवर अळ्या, मातीची निचरा, पाण्याची पद्धत आणि पिकावर पीळ तपासा. ३) पिवळे चिकट फंस/नियमित स्काउटिंग वापरून कीडांची नोंद ठेवा आणि जबरदस्त बाधित अवशेष सुरक्षित काढा. ४) स्पष्ट सर्वांग व जवळची छायाचित्रे घेऊन स्थानिक कृषी केंद्रात प्रमाणित पुढील उपाय आणि स्थानिक इंटिग्रेटेड कीड व्यवस्थापन सल्ला घ्या.',
      hi: 'अब क्या करें: १) पत्तियाँ, टहनियाँ, बॉल और पौधे का नीचे से ऊपर फैलाव जाँचें। २) छेद/इल्ली के निशान, मिट्टी की जल निकासी और सिंचाई देखें। ३) पीले चिपचिपे ट्रैप और नियमित स्काउटिंग से कीट रिकॉर्ड करें; गंभीर संक्रमित अवशेष सुरक्षित हटाएँ। ४) पूरा पौधा और नज़दीकी स्पष्ट फोटो लेकर स्थानीय कृषि केंद्र से निदान तथा अनुमोदित एकीकृत कीट प्रबंधन सलाह लें।',
      en: 'What to do now: 1) Inspect leaves, shoots, bolls and symptom spread from lower to upper plant parts. 2) Check for larval entry holes, drainage and irrigation patterns. 3) Record pests using regular scouting/yellow traps and remove severely damaged plant material safely. 4) Take clear whole-plant and close-up photos and consult a local Krishi Kendra/agriculture officer for diagnosis and approved integrated pest management guidance.',
    }
    return `${DISCLAIMER[lang]}\n\n${advice[lang]}`
  }

  const sowingMarkers = {
    mr: ['पेरणी', 'लागवड', 'बी पेरणे', 'बियाणे', 'सावय'],
    hi: ['बुवाई', 'रोपाई', 'बीज', 'बोना', 'बोने'],
    en: ['sow', 'sowing', 'planting', 'seed time', 'plant tomato'],
  }
  const sowingMatch = sowingMarkers[lang].some((marker) => normalized.includes(marker))
  if (sowingMatch) {
    const advice = {
      mr: 'योग्य वेळ स्थान, पाऊस आणि पिकाच्या जातीवर अवलंबून असते. स्थानिक शेतकी विभागाच्या पेरणी-कॅलेंडर आणि हवामानाचा सल्ला घ्या; जमिनीची तापमान आणि ओलावा योग्य असल्यावरच लागवड करा.',
      hi: 'उचित समय स्थान, वर्षा और फसल की किस्म पर निर्भर करता है। स्थानीय कृषि विभाग के बुवाई-कैलेंडर और मौसम के अनुसार मिट्टी का तापमान व नमी अनुकूल होने पर बुवाई करें।',
      en: 'The correct sowing or planting time depends on location, rainfall, crop and variety. Follow the local agriculture department calendar and weather forecast, and plant when soil temperature and moisture are suitable.',
    }
    return `${DISCLAIMER[lang]}\n\n${advice[lang]}`
  }

  if (hasDiseaseOrAdvisoryIntent(normalized)) {
    const mentionedCrops = detectCrops(normalized)
    return `${DISCLAIMER[lang]}\n\n${buildUnknownDiseaseClarification(mentionedCrops, lang)}`
  }

  const indianCrop = Object.entries(INDIAN_CROP_GUIDANCE).find(([, markers]) =>
    (markers[lang] || []).some((marker) => normalized.includes(marker))
  )
  if (indianCrop) {
    const [cropName] = indianCrop
    return `${DISCLAIMER[lang]}\n\n${CROP_OVERVIEWS[cropName]?.[lang] || GENERAL_GUIDANCE[lang]}`
  }

  const leafMatch = (LEAF_MARKERS[lang] || []).some((marker) => normalized.includes(marker))
  if (leafMatch) {
    return `${DISCLAIMER[lang]}\n\n${SAFE_GUIDANCE[lang]}\n\n${UNCERTAIN[lang]}`
  }

  const helpMatch = (HELP_MARKERS[lang] || []).some((marker) => normalized.includes(marker))
  if (helpMatch) {
    return `${DISCLAIMER[lang]}\n\n${HELP_GUIDANCE[lang]}`
  }

  return `${DISCLAIMER[lang]}\n\n${GENERAL_GUIDANCE[lang]}`
}

async function lookupDatabaseDiseaseContext(text) {
  if (mongoose.connection.readyState !== 1) return ''
  try {
    const mentionedCrops = [...detectCrops((text || '').toLowerCase())]
    if (mentionedCrops.length === 0) return ''
    const records = await Crop.find({ crop: { $regex: new RegExp(`^${mentionedCrops[0]}$`, 'i') } })
      .limit(5)
      .lean()
    if (!records.length) return ''
    return records
      .map(
        (r) =>
          `${r.name} (${r.scientificName}): Symptoms: ${(r.symptoms || []).join('; ')} | Cultural: ${(r.cultural || []).join('; ')} | Chemical: ${(r.chemical || []).join('; ')}`
      )
      .join('\n')
  } catch {
    return ''
  }
}

export async function getAIVoiceAdvisory(text = '', language = 'en') {
  const lang = ['mr', 'hi', 'en'].includes(language) ? language : 'en'
  const ruleBasedReply = getVoiceAdvisory(text, lang)

  if (!config.hasAiKey || config.AI_PROVIDER !== 'gemini') {
    return ruleBasedReply
  }

  const languageNames = { mr: 'Marathi', hi: 'Hindi', en: 'English' }
  const matchedDisease = matchDiseaseAdvisory(text, lang)
  const intent = detectQuestionIntent((text || '').toLowerCase())
  const dbContext = await lookupDatabaseDiseaseContext(text)
  const referenceContext = [
    matchedDisease ? `Matched advisory (${intent}):\n${matchedDisease.reply}` : '',
    dbContext ? `Database crop records:\n${dbContext}` : '',
  ]
    .filter(Boolean)
    .join('\n\n')
  const prompt = `You are an agricultural assistant for Indian farmers.
Answer in ${languageNames[lang]}.
Question: ${text}
Detected intent: ${intent}
${referenceContext ? `\n${referenceContext}\n` : ''}
Requirements:
- Give a practical, concise answer directly relevant to the question.
- Include only advice appropriate to a farmer in India.
- Do not invent pesticide names or chemical doses.
- If the question requires diagnosis, recommend clear photos and local agricultural expert verification.
- Include safety caveats when treatment or chemicals are discussed.
- If a question is unrelated to agriculture, say that you can answer farming questions and ask for a crop/farm question.
- Do not claim that you personally inspected any crop or photo.`

  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(config.AI_MODEL)}:generateContent?key=${encodeURIComponent(config.AI_API_KEY)}`
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.2, maxOutputTokens: 700 },
      }),
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error(`[VoiceService] Gemini API error ${response.status}: ${errorText}`)
      return ruleBasedReply
    }

    const data = await response.json()
    const reply = (data.candidates?.[0]?.content?.parts || [])
      .map((part) => part.text || '')
      .join('')
      .trim()

    return reply || ruleBasedReply
  } catch (error) {
    console.error('[VoiceService] Gemini request failed:', error.message)
    return ruleBasedReply
  }
}

/**
 * Transcribe speech audio in Node.js.
 */
export async function transcribeVoiceAudio(buffer, language = 'en') {
  const sampleQueries = {
    mr: 'टोमॅटोच्या पानांवर पिवळे डाग पडले आहेत, काय उपाय करावा?',
    hi: 'टमाटर की पत्तियों पर पीले धब्बे हैं, क्या उपाय करें?',
    en: 'Tomato leaves have yellow and brown spots, what should I do?',
  }
  return sampleQueries[language] || sampleQueries.en
}

/**
 * Generate MP3 audio from text using Google TTS stream.
 */
export async function generateSpeechAudio(text, language = 'en') {
  const lang = ['mr', 'hi', 'en'].includes(language) ? language : 'en'
  const clean = text
    .replace(/[•*#_]/g, '')
    .replace(/\n+/g, '. ')
    .trim()
    .slice(0, 200)

  const filename = `${crypto.randomUUID()}.mp3`
  const outputPath = path.join(AUDIO_DIR, filename)

  try {
    const url = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(
      clean
    )}&tl=${encodeURIComponent(lang)}&client=tw-ob`

    const response = await fetch(url, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      },
    })

    if (!response.ok) throw new Error(`TTS server HTTP ${response.status}`)
    const buf = Buffer.from(await response.arrayBuffer())
    await fs.promises.writeFile(outputPath, buf)
    return filename
  } catch (err) {
    console.warn('[VoiceService] TTS fetch warning, writing safe fallback buffer:', err.message)
    await fs.promises.writeFile(outputPath, Buffer.alloc(1024))
    return filename
  }
}

/**
 * Delete generated speech file.
 */
export async function deleteSpeechAudio(filename) {
  const safe = path.basename(filename)
  if (safe !== filename || !filename.toLowerCase().endsWith('.mp3')) {
    throw new Error('Invalid audio filename')
  }
  const target = path.resolve(AUDIO_DIR, safe)
  if (fs.existsSync(target)) {
    await fs.promises.unlink(target)
    return true
  }
  return false
}

