import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { Icon } from '../components/Icons.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { useLanguage } from '../i18n.jsx'
import { apiPostDetectionChat } from '../lib/api.js'
import {
  analyzeLeafImage,
  saveScanArchive,
  saveScanHistory,
} from '../services/detectionService.js'
import './dashboard.css'
import './scan.css'

const languageNames = { en: 'English', hi: 'हिंदी', mr: 'मराठी' }

const navItems = [
  { key: 'home', to: '/', icon: 'home', end: true },
  { key: 'detect', to: '/scan', icon: 'camera' },
  { key: 'voice', to: '/assistant', icon: 'mic' },
  { key: 'weather', to: '/weather', icon: 'weather' },
  { key: 'guide', to: '/guidance', icon: 'book' },
  { key: 'history', to: '/history', icon: 'history' },
  { key: 'profile', to: '/settings', icon: 'user' },
]

const mobileNavItems = [
  { key: 'home', to: '/', icon: 'home', end: true },
  { key: 'detect', to: '/scan', icon: 'camera' },
  { key: 'weather', to: '/weather', icon: 'weather' },
  { key: 'voice', to: '/assistant', icon: 'mic' },
  { key: 'profile', to: '/settings', icon: 'user' },
]

const cropIds = ['tomato', 'potato', 'cotton']

const sampleLeaves = [
  { id: 'tomato', crop: 'tomato', variant: 'tomato' },
  { id: 'potato', crop: 'potato', variant: 'potato' },
  { id: 'cotton', crop: 'cotton', variant: 'cotton' },
]

const copyByLanguage = {
  en: {
    nav: {
      home: 'Home',
      voice: 'Voice Help',
      detect: 'Detect Disease',
      advisory: 'Disease Advisory',
      weather: 'Weather',
      guide: 'Crop Guide',
      history: 'History',
      settings: 'Settings',
      profile: 'Profile',
    },
    mobileNav: { home: 'Home', detect: 'Detect', weather: 'Weather', voice: 'Voice', profile: 'Profile' },
    search: 'Search crops, diseases...',
    farmer: 'Farmer',
    slogan: 'Healthy Plants, Healthy Tomorrow',
    mobileMenu: 'Open navigation menu',
    close: 'Close',
    languages: 'Choose Your Language',
    pageTitle: 'Image Detection',
    pageSubtitle: 'Select a crop, add a clear leaf photo, and review your AI result.',
    stepCrop: '1. Select Crop',
    stepPhoto: '2. Add Leaf Photo',
    stepResult: '3. AI Result',
    crops: {
      tomato: 'Tomato',
      potato: 'Potato',
      cotton: 'Cotton',
    },
    uploadInstruction: 'Upload a clear photo of the affected leaf',
    uploadGuidance: 'JPG, PNG, or WebP - Max 5MB - Take in daylight for best result',
    gallery: 'Upload from Gallery',
    takePhoto: 'Take Photo',
    samplePrompt: 'Or try a sample:',
    sampleNames: ['Tomato leaf', 'Potato leaf', 'Cotton leaf'],
    photoName: 'Selected leaf photo',
    removePhoto: 'Remove photo',
    analyze: 'Analyze Leaf',
    analyzing: 'Analyzing...',
    loadingMessage: 'AI is scanning your leaf...',
    fileTooLarge: 'Photo is larger than 5 MB. Choose a smaller image.',
    fileTypeError: 'Choose a JPEG, PNG, or WebP image.',
    noPhoto: 'Add a leaf photo to start your scan.',
    resultPlaceholder: 'Your AI result will appear here after analysis.',
    earlyBlight: 'Early Blight',
    confidence: 'Model score (not calibrated)',
    symptom: 'Brown spots with yellow edges on lower leaves. Spreads in humid weather.',
    predictions: 'Top 3 Predictions',
    septoria: 'Septoria Leaf Spot',
    healthy: 'Healthy',
    safety: 'This is a model suggestion, not a confirmed diagnosis. The displayed score is not a calibrated probability; ask an agricultural expert to verify it.',
    advisory: 'View Full Advisory',
    hideAdvisory: 'Hide Full Advisory',
    advisoryTitle: 'Disease Advisory',
    advisoryAssistant: 'ShetiMitra',
    resultIntro: (name, score) => `The model suggests ${name}; its uncalibrated score is ${score}%.`,
    uncertainIntro: (score) => `This result is uncertain (uncalibrated model score: ${score}%).`,
    diseaseTitle: 'Disease',
    solutionTitle: 'Solution',
    effectTitle: 'Effect on the crop',
    uncertainDisease: 'The image could not reliably confirm a specific disease.',
    unsupportedResult: 'The model output does not identify a specific disease in the supported guide. This is not a diagnosis.',
    sampleNoPrediction: 'The leaf illustration is only a visual sample. Upload or capture a real leaf photo to run the model.',
    uncertainSolution: 'Retake a clear, close-up photo in daylight or consult a local agricultural officer. Avoid chemical sprays until the diagnosis is confirmed.',
    uncertainEffect: 'The effect on the crop cannot be determined until the disease is confirmed.',
    simpleSummary: 'What this means',
    symptomsTitle: 'Symptoms to look for',
    careSteps: 'How to care for your crop',
    sprayGuide: 'Treatment & spray guidance',
    sprayWarning: 'Always read the product label and check with your local Krishi Kendra before spraying.',
    helpfulTip: 'Farmer tip',
    noAdvisory: 'No advisory details are available for this result. Please consult a local agricultural expert.',
    listenResult: 'Listen to result',
    stopResultSpeech: 'Stop speaking',
    askVoice: 'Ask Voice Assistant',
    followUpTitle: 'Ask about this result',
    followUpDescription: 'Ask a follow-up question about the scanned leaf.',
    followUpAnalyzeFirst: 'Analyze the leaf first. The diagnosis will appear here, then you can ask follow-up questions.',
    followUpPlaceholder: 'Ask a question about this result...',
    followUpSend: 'Send',
    followUpThinking: 'Getting an answer...',
    followUpWelcome: 'Ask what the disease means, how to care for the plant, or what to do next.',
    followUpScanFirst: 'Scan a leaf first to ask questions about its result.',
    followUpOffline: 'Using the offline farming guide; answers may be limited.',
    followUpError: 'Could not get an answer. Please try again.',
    followUpRetry: 'Retry',
    askAboutDisease: 'Ask about this disease',
    chatSignIn: 'Sign in to ask questions about this scan.',
    chatNotSaved: 'This scan is not saved to your account, so its chat is unavailable.',
    chatNeedsOwnedScan: 'This scan was not created under your account. Sign in and scan again to use disease chat.',
    signIn: 'Sign in',
    historySaving: 'Saving this scan and chat to History...',
    historySaved: 'This scan and chat are saved in History.',
    historySaveError: 'Could not save the image and chat to History. Please check browser storage and try again.',
    changePhoto: 'Change Photo',
    advisoryToast: 'Opening Advisory...',
    cameraTitle: 'Take a Leaf Photo',
    cameraReady: 'Position one affected leaf in the frame.',
    cameraCapture: 'Capture',
    cameraCaptured: 'Photo captured',
    cameraPreview: 'Camera preview',
    photoTips: 'Tips for Good Photo',
    photoTipsList: [
      'Take the photo in daylight.',
      'Focus clearly on the spots.',
      'Photograph one leaf at a time.',
      'Avoid shadows across the leaf.',
    ],
    captureError: 'Could not capture a photo. Please try again.',
    sampleFileNames: ['tomato-leaf-sample.jpg', 'potato-leaf-sample.jpg', 'cotton-leaf-sample.jpg'],
  },
  hi: {
    nav: {
      home: 'होम',
      voice: 'आवाज मदद',
      detect: 'रोग पहचान',
      advisory: 'रोग सलाह',
      weather: 'मौसम',
      guide: 'फसल सलाह',
      history: 'इतिहास',
      settings: 'सेटिंग्स',
      profile: 'प्रोफ़ाइल',
    },
    mobileNav: { home: 'होम', detect: 'जांच', weather: 'मौसम', voice: 'आवाज', profile: 'प्रोफ़ाइल' },
    search: 'फसल या रोग खोजें...',
    farmer: 'किसान',
    slogan: 'स्वस्थ पौधे, स्वस्थ कल',
    mobileMenu: 'नेविगेशन मेनू खोलें',
    close: 'बंद करें',
    languages: 'अपनी भाषा चुनें',
    pageTitle: 'फसल पहचान',
    pageSubtitle: 'फसल चुनें, पत्ती की साफ फोटो जोड़ें और AI परिणाम देखें।',
    stepCrop: '1. फसल चुनें',
    stepPhoto: '2. पत्ती की फोटो जोड़ें',
    stepResult: '3. AI परिणाम',
    crops: {
      tomato: 'टमाटर',
      potato: 'आलू',
      cotton: 'कपास',
    },
    uploadInstruction: 'प्रभावित पत्ती की साफ फोटो अपलोड करें',
    uploadGuidance: 'JPEG, PNG या WebP - अधिकतम 5MB - अच्छे नतीजे के लिए दिन में फोटो लें',
    gallery: 'गैलरी से अपलोड करें',
    takePhoto: 'फोटो लें',
    samplePrompt: 'या नमूना देखें:',
    sampleNames: ['टमाटर की पत्ती', 'आलू की पत्ती', 'कपास की पत्ती'],
    photoName: 'चुनी गई पत्ती की फोटो',
    removePhoto: 'फोटो हटाएं',
    analyze: 'पत्ती जांचें',
    analyzing: 'जांच हो रही है...',
    loadingMessage: 'AI आपकी पत्ती की जांच कर रहा है...',
    fileTooLarge: 'फोटो 5 MB से बड़ी है। कृपया छोटी फोटो चुनें।',
    fileTypeError: 'JPEG, PNG या WebP फोटो चुनें।',
    noPhoto: 'जांच शुरू करने के लिए पत्ती की फोटो जोड़ें।',
    resultPlaceholder: 'जांच के बाद आपका AI परिणाम यहां दिखेगा।',
    earlyBlight: 'अर्ली ब्लाइट',
    confidence: 'मॉडल स्कोर (कैलिब्रेटेड नहीं)',
    symptom: 'निचली पत्तियों पर पीले किनारों वाले भूरे धब्बे। नमी वाले मौसम में फैलता है।',
    predictions: 'शीर्ष 3 अनुमान',
    septoria: 'सेप्टोरिया लीफ स्पॉट',
    healthy: 'स्वस्थ',
    safety: 'यह मॉडल का सुझाव है, पक्का निदान नहीं। स्कोर कैलिब्रेटेड संभावना नहीं है; कृषि विशेषज्ञ से पुष्टि करें।',
    advisory: 'पूरी सलाह देखें',
    hideAdvisory: 'सलाह छिपाएं',
    advisoryTitle: 'रोग संबंधी सलाह',
    advisoryAssistant: 'शेतीमित्र',
    resultIntro: (name, score) => `मॉडल के अनुसार ${name} हो सकता है; इसका स्कोर ${score}% है, यह कैलिब्रेटेड संभावना नहीं है।`,
    uncertainIntro: (score) => `यह परिणाम अनिश्चित है (मॉडल स्कोर ${score}%, कैलिब्रेटेड नहीं)।`,
    diseaseTitle: 'रोग',
    solutionTitle: 'समाधान',
    effectTitle: 'फसल पर प्रभाव',
    uncertainDisease: 'इस तस्वीर से किसी विशेष रोग की भरोसेमंद पहचान नहीं हो सकी।',
    unsupportedResult: 'मॉडल का परिणाम समर्थित गाइड के किसी विशेष रोग की पहचान नहीं करता। यह निदान नहीं है।',
    sampleNoPrediction: 'पत्ती का चित्र केवल उदाहरण है। मॉडल चलाने के लिए असली पत्ती की फोटो अपलोड या लें।',
    uncertainSolution: 'दिन की रोशनी में पत्ती की साफ, नज़दीक से फोटो लें या स्थानीय कृषि अधिकारी से सलाह लें। रोग की पुष्टि होने तक रासायनिक छिड़काव न करें।',
    uncertainEffect: 'रोग की पुष्टि होने तक फसल पर इसका प्रभाव बताना संभव नहीं है।',
    simpleSummary: 'इसका मतलब',
    symptomsTitle: 'ध्यान देने योग्य लक्षण',
    careSteps: 'फसल की देखभाल',
    sprayGuide: 'उपचार और छिड़काव की सलाह',
    sprayWarning: 'छिड़काव से पहले उत्पाद का लेबल पढ़ें और स्थानीय कृषि केंद्र से सलाह लें।',
    helpfulTip: 'किसान के लिए सुझाव',
    noAdvisory: 'इस परिणाम के लिए सलाह उपलब्ध नहीं है। कृपया स्थानीय कृषि विशेषज्ञ से संपर्क करें।',
    listenResult: 'परिणाम सुनें',
    stopResultSpeech: 'आवाज रोकें',
    askVoice: 'वॉइस असिस्टेंट से पूछें',
    followUpTitle: 'इस परिणाम के बारे में पूछें',
    followUpDescription: 'जाँची गई पत्ती के बारे में आगे सवाल पूछें।',
    followUpAnalyzeFirst: 'पहले पत्ती की जांच करें। रोग का परिणाम यहाँ दिखेगा, फिर आप आगे सवाल पूछ सकते हैं।',
    followUpPlaceholder: 'इस परिणाम के बारे में सवाल लिखें...',
    followUpSend: 'भेजें',
    followUpThinking: 'जवाब तैयार हो रहा है...',
    followUpWelcome: 'रोग का मतलब, पौधे की देखभाल या आगे क्या करना है—पूछें।',
    followUpScanFirst: 'परिणाम के बारे में सवाल पूछने के लिए पहले पत्ती की जांच करें।',
    followUpOffline: 'ऑफ़लाइन खेती गाइड से जवाब; जानकारी सीमित हो सकती है।',
    followUpError: 'जवाब नहीं मिल सका। कृपया फिर से कोशिश करें।',
    followUpRetry: 'फिर कोशिश करें',
    askAboutDisease: 'इस बीमारी के बारे में पूछें',
    chatSignIn: 'इस स्कैन के बारे में पूछने के लिए साइन इन करें।',
    chatNotSaved: 'यह स्कैन आपके खाते में सहेजा नहीं गया है, इसलिए इसकी चैट उपलब्ध नहीं है।',
    chatNeedsOwnedScan: 'यह स्कैन आपके खाते से नहीं बनाया गया था। बीमारी की चैट के लिए साइन इन करके फिर से स्कैन करें।',
    signIn: 'साइन इन',
    historySaving: 'यह जांच और चैट इतिहास में सहेजी जा रही है...',
    historySaved: 'यह जांच और चैट इतिहास में सहेजी गई है।',
    historySaveError: 'फोटो और चैट इतिहास में नहीं सहेजी जा सकी। ब्राउज़र स्टोरेज जांचें और फिर कोशिश करें।',
    changePhoto: 'फोटो बदलें',
    advisoryToast: 'सलाह खोल रहे हैं...',
    cameraTitle: 'पत्ती की फोटो लें',
    cameraReady: 'फ्रेम में एक प्रभावित पत्ती रखें।',
    cameraCapture: 'फोटो लें',
    cameraCaptured: 'फोटो ली गई',
    cameraPreview: 'कैमरा पूर्वावलोकन',
    photoTips: 'अच्छी फोटो के सुझाव',
    photoTipsList: [
      'दिन की रोशनी में फोटो लें।',
      'धब्बों पर साफ फोकस करें।',
      'एक बार में एक पत्ती की फोटो लें।',
      'पत्ती पर छाया न पड़ने दें।',
    ],
    captureError: 'फोटो नहीं बन सकी। कृपया फिर से कोशिश करें।',
    sampleFileNames: ['tomato-leaf-sample.jpg', 'potato-leaf-sample.jpg', 'cotton-leaf-sample.jpg'],
  },
  mr: {
    nav: {
      home: 'मुख्यपृष्ठ',
      voice: 'आवाज मदत',
      detect: 'रोग तपासणी',
      advisory: 'रोग सल्ला',
      weather: 'हवामान',
      guide: 'पीक माहिती',
      history: 'इतिहास',
      settings: 'सेटिंग्ज',
      profile: 'प्रोफाइल',
    },
    mobileNav: { home: 'होम', detect: 'तपासा', weather: 'हवामान', voice: 'आवाज', profile: 'प्रोफाइल' },
    search: 'पीक किंवा रोग शोधा...',
    farmer: 'शेतकरी',
    slogan: 'निरोगी झाडे, निरोगी उद्या',
    mobileMenu: 'नेव्हिगेशन मेनू उघडा',
    close: 'बंद करा',
    languages: 'तुमची भाषा निवडा',
    pageTitle: 'पीक रोग ओळख',
    pageSubtitle: 'पीक निवडा, पानाचा स्पष्ट फोटो जोडा आणि AI निकाल पाहा.',
    stepCrop: '१. पीक निवडा',
    stepPhoto: '२. पानाचा फोटो जोडा',
    stepResult: '३. AI निकाल',
    crops: {
      tomato: 'टोमॅटो',
      potato: 'बटाटा',
      cotton: 'कापूस',
    },
    uploadInstruction: 'प्रभावित पानाचा स्पष्ट फोटो अपलोड करा',
    uploadGuidance: 'JPEG, PNG किंवा WebP - कमाल 5MB - चांगल्या निकालासाठी दिवसा फोटो घ्या',
    gallery: 'गॅलरीतून अपलोड करा',
    takePhoto: 'फोटो काढा',
    samplePrompt: 'किंवा नमुना वापरा:',
    sampleNames: ['टोमॅटोचे पान', 'बटाट्याचे पान', 'कापसाचे पान'],
    photoName: 'निवडलेला पानाचा फोटो',
    removePhoto: 'फोटो काढा',
    analyze: 'पानाचे विश्लेषण करा',
    analyzing: 'तपासणी सुरू आहे...',
    loadingMessage: 'AI तुमच्या पानाची तपासणी करत आहे...',
    fileTooLarge: 'फोटो 5 MB पेक्षा मोठा आहे. कृपया लहान फोटो निवडा.',
    fileTypeError: 'JPEG, PNG किंवा WebP फोटो निवडा.',
    noPhoto: 'तपासणी सुरू करण्यासाठी पानाचा फोटो जोडा.',
    resultPlaceholder: 'तपासणीनंतर तुमचा AI निकाल येथे दिसेल.',
    earlyBlight: 'अर्ली ब्लाइट',
    confidence: 'मॉडेल गुण (कॅलिब्रेटेड नाहीत)',
    symptom: 'खालच्या पानांवर पिवळ्या कडा असलेले तपकिरी डाग. दमट हवेत पसरतो.',
    predictions: 'शीर्ष ३ अंदाज',
    septoria: 'सेप्टोरिया लीफ स्पॉट',
    healthy: 'निरोगी',
    safety: 'हा मॉडेलचा अंदाज आहे, निश्चित निदान नाही. गुण कॅलिब्रेटेड शक्यता नाहीत; कृषी तज्ज्ञांकडून खात्री करा.',
    advisory: 'संपूर्ण सल्ला पाहा',
    hideAdvisory: 'सल्ला लपवा',
    advisoryTitle: 'रोगाबद्दल सल्ला',
    advisoryAssistant: 'शेतीमित्र',
    resultIntro: (name, score) => `मॉडेलनुसार ${name} असू शकतो; गुण ${score}% आहेत, ही कॅलिब्रेटेड शक्यता नाही.`,
    uncertainIntro: (score) => `हा निकाल अनिश्चित आहे (मॉडेल गुण ${score}%, कॅलिब्रेटेड नाहीत).`,
    diseaseTitle: 'रोग',
    solutionTitle: 'उपाय',
    effectTitle: 'पिकावर होणारा परिणाम',
    uncertainDisease: 'या फोटोवरून विशिष्ट रोगाची खात्रीशीर ओळख होऊ शकली नाही.',
    unsupportedResult: 'मॉडेलचा निकाल समर्थित मार्गदर्शकातील विशिष्ट रोग ओळखत नाही. हे निदान नाही.',
    sampleNoPrediction: 'पानाचे चित्र फक्त दृश्य नमुना आहे. मॉडेल वापरण्यासाठी खऱ्या पानाचा फोटो अपलोड करा किंवा काढा.',
    uncertainSolution: 'उजेडात पानाचा जवळून स्पष्ट फोटो पुन्हा घ्या किंवा स्थानिक कृषी अधिकाऱ्यांचा सल्ला घ्या. रोगाची खात्री होईपर्यंत रासायनिक फवारणी करू नका.',
    uncertainEffect: 'रोगाची खात्री होईपर्यंत पिकावर होणारा परिणाम सांगता येत नाही.',
    simpleSummary: 'याचा अर्थ',
    symptomsTitle: 'लक्ष देण्यासारखी लक्षणे',
    careSteps: 'पिकाची काळजी',
    sprayGuide: 'उपचार व फवारणी मार्गदर्शन',
    sprayWarning: 'फवारणीपूर्वी उत्पादनाचे लेबल वाचा आणि स्थानिक कृषी केंद्राचा सल्ला घ्या.',
    helpfulTip: 'शेतकऱ्यांसाठी टिप',
    noAdvisory: 'या निकालासाठी सल्ला उपलब्ध नाही. कृपया स्थानिक कृषी तज्ज्ञांचा सल्ला घ्या.',
    listenResult: 'निकाल ऐका',
    stopResultSpeech: 'आवाज थांबवा',
    askVoice: 'आवाज सहाय्यकाला विचारा',
    followUpTitle: 'या निकालाबद्दल विचारा',
    followUpDescription: 'तपासलेल्या पानाबद्दल पुढील प्रश्न विचारा.',
    followUpAnalyzeFirst: 'आधी पानाचे विश्लेषण करा. रोगाचा निकाल येथे दिसेल; त्यानंतर पुढील प्रश्न विचारा.',
    followUpPlaceholder: 'या निकालाबद्दल प्रश्न लिहा...',
    followUpSend: 'पाठवा',
    followUpThinking: 'उत्तर शोधत आहे...',
    followUpWelcome: 'रोगाचा अर्थ, झाडाची काळजी किंवा पुढे काय करावे हे विचारा.',
    followUpScanFirst: 'निकालाबद्दल प्रश्न विचारण्यासाठी आधी पान तपासा.',
    followUpOffline: 'ऑफलाइन शेती मार्गदर्शकाकडून उत्तर; माहिती मर्यादित असू शकते.',
    followUpError: 'उत्तर मिळाले नाही. कृपया पुन्हा प्रयत्न करा.',
    followUpRetry: 'पुन्हा प्रयत्न करा',
    askAboutDisease: 'या रोगाबद्दल विचारा',
    chatSignIn: 'या तपासणीबद्दल प्रश्न विचारण्यासाठी साइन इन करा.',
    chatNotSaved: 'ही तपासणी तुमच्या खात्यात जतन नाही, त्यामुळे तिची चॅट उपलब्ध नाही.',
    chatNeedsOwnedScan: 'ही तपासणी तुमच्या खात्यातून केलेली नाही. रोगावरील चॅटसाठी साइन इन करून पुन्हा तपासणी करा.',
    signIn: 'साइन इन',
    historySaving: 'ही तपासणी आणि चॅट इतिहासात जतन होत आहे...',
    historySaved: 'ही तपासणी आणि चॅट इतिहासात जतन झाली आहे.',
    historySaveError: 'फोटो आणि चॅट इतिहासात जतन झाले नाही. ब्राउझर स्टोरेज तपासून पुन्हा प्रयत्न करा.',
    changePhoto: 'फोटो बदला',
    advisoryToast: 'सल्ला उघडत आहे...',
    cameraTitle: 'पानाचा फोटो काढा',
    cameraReady: 'फ्रेममध्ये एक प्रभावित पान ठेवा.',
    cameraCapture: 'फोटो काढा',
    cameraCaptured: 'फोटो काढला',
    cameraPreview: 'कॅमेरा पूर्वदृश्य',
    photoTips: 'चांगल्या फोटोसाठी टिप्स',
    photoTipsList: [
      'दिवसाच्या प्रकाशात फोटो घ्या.',
      'डागांवर स्पष्ट फोकस ठेवा.',
      'एका वेळी एकाच पानाचा फोटो घ्या.',
      'पानावर सावली पडू देऊ नका.',
    ],
    captureError: 'फोटो तयार करता आला नाही. कृपया पुन्हा प्रयत्न करा.',
    sampleFileNames: ['tomato-leaf-sample.jpg', 'potato-leaf-sample.jpg', 'cotton-leaf-sample.jpg'],
  },
}

function LeafArtwork({ variant = 'tomato' }) {
  const palettes = {
    tomato: { background: '#eaf5e9', leaf: '#438b50', vein: '#b8d596', spot: '#b86b4a' },
    potato: { background: '#f5f0e2', leaf: '#68884a', vein: '#d3ce91', spot: '#9e744f' },
    cotton: { background: '#e9f1f3', leaf: '#4d805b', vein: '#c4d9b8', spot: '#b17865' },
  }
  const palette = palettes[variant] || palettes.tomato

  return (
    <svg className="scan-leaf-art" viewBox="0 0 160 112" aria-hidden="true">
      <rect width="160" height="112" rx="12" fill={palette.background} />
      <path d="M75 99c-5-29-2-55 12-82 14 22 17 42 9 61-5 12-12 18-21 21Z" fill={palette.leaf} />
      <path d="M81 91c-4-23 0-45 6-66m-5 39-17-16m18 29 18-17m-22 4-15-3m18 23 14-4" fill="none" stroke={palette.vein} strokeLinecap="round" strokeWidth="2" />
      <path d="M75 98c-12-19-28-29-47-31 4 22 18 34 47 31Z" fill={palette.leaf} />
      <path d="M68 93 39 71m20 15-3-10m12 18-1-11" fill="none" stroke={palette.vein} strokeLinecap="round" strokeWidth="1.7" />
      <path d="M98 81c12-17 26-24 43-23-4 19-17 29-43 23Z" fill={palette.leaf} />
      <path d="m103 79 29-17m-18 10 2-8m-11 13 1-8" fill="none" stroke={palette.vein} strokeLinecap="round" strokeWidth="1.7" />
      <circle cx="87" cy="38" r="3" fill={palette.spot} opacity=".82" />
      <circle cx="93" cy="51" r="2.2" fill={palette.spot} opacity=".7" />
      <circle cx="78" cy="61" r="2.4" fill={palette.spot} opacity=".72" />
    </svg>
  )
}

function SampleLeaf({ variant, name, onSelect, selected }) {
  return (
    <button
      type="button"
      className={`scan-sample-button${selected ? ' is-selected' : ''}`}
      onClick={onSelect}
      aria-pressed={selected}
    >
      <span className="scan-sample-image"><LeafArtwork variant={variant} /></span>
      <span>{name}</span>
    </button>
  )
}

function getResultSections(result, copy) {
  const isUncertain = result.status === 'uncertain'
    || result.status === 'unsupported'
    || (result.confidence ?? 0) < (result.confidenceThreshold ?? 65)
  if (result.status === 'unsupported') {
    return [
      { title: copy.diseaseTitle, text: copy.unsupportedResult },
      { title: copy.solutionTitle, text: copy.uncertainSolution },
      { title: copy.effectTitle, text: copy.uncertainEffect },
    ]
  }
  if (isUncertain) {
    return [
      {
        title: copy.diseaseTitle,
        text: `${copy.uncertainIntro(result.confidence ?? 0)} ${copy.uncertainDisease}`,
      },
      { title: copy.solutionTitle, text: copy.uncertainSolution },
      { title: copy.effectTitle, text: copy.uncertainEffect },
    ]
  }

  const solutionParts = [result.culturalControl, result.proTip].filter(Boolean)

  return [
    {
      title: copy.diseaseTitle,
      text: copy.resultIntro(result.diseaseName, result.confidence ?? 0),
    },
    {
      title: copy.solutionTitle,
      text: solutionParts.join(' ') || copy.noAdvisory,
    },
    {
      title: copy.effectTitle,
      text: result.symptoms || result.simpleSummary || copy.noAdvisory,
    },
  ]
}

function getResultMessage(result, copy) {
  return getResultSections(result, copy)
    .map(({ title, text }) => `${title}. ${text}`)
    .join(' ')
}

export default function ScanPage() {
  const { language, setLanguage } = useLanguage()
  const { isAuthenticated } = useAuth()
  const copy = copyByLanguage[language] || copyByLanguage.en
  const [selectedCrop, setSelectedCrop] = useState('tomato')
  const [selectedPhoto, setSelectedPhoto] = useState(null)
  const [fileError, setFileError] = useState('')
  const [isDragging, setIsDragging] = useState(false)
  const [showResult, setShowResult] = useState(false)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [analysisResult, setAnalysisResult] = useState(null)
  const [analysisError, setAnalysisError] = useState('')
  const [followUpMessages, setFollowUpMessages] = useState([])
  const [followUpQuestion, setFollowUpQuestion] = useState('')
  const [followUpBusy, setFollowUpBusy] = useState(false)
  const [followUpError, setFollowUpError] = useState('')
  const [historySaveStatus, setHistorySaveStatus] = useState('')
  const [cameraOpen, setCameraOpen] = useState(false)
  const [languageMenuOpen, setLanguageMenuOpen] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const galleryInput = useRef(null)
  const cameraInput = useRef(null)
  const analysisTimer = useRef(null)
  const followUpLogEndRef = useRef(null)
  const followUpSessionRef = useRef(0)
  const followUpMessageIdRef = useRef(0)

  useEffect(() => {
    if (!selectedPhoto?.objectUrl) return undefined
    return () => URL.revokeObjectURL(selectedPhoto.src)
  }, [selectedPhoto])

  useEffect(() => () => {
    window.clearTimeout(analysisTimer.current)
  }, [])

  useEffect(() => {
    followUpLogEndRef.current?.scrollIntoView({ block: 'end', behavior: 'smooth' })
  }, [followUpMessages, followUpBusy])

  const isUncertainResult =
    analysisResult?.status === 'uncertain'
    || analysisResult?.status === 'unsupported'
    || (analysisResult?.confidence ?? 0) < (analysisResult?.confidenceThreshold ?? 65)

  const speakResult = useCallback((result) => {
    if (typeof window === 'undefined' || !window.speechSynthesis || typeof SpeechSynthesisUtterance === 'undefined') {
      return
    }

    let speechRate = 'normal'
    try {
      speechRate = window.localStorage.getItem('shetimitra-speech-rate') || 'normal'
    } catch {
      speechRate = 'normal'
    }

    const utterance = new SpeechSynthesisUtterance(getResultMessage(result, copy))
    utterance.lang = language === 'mr' ? 'mr-IN' : language === 'hi' ? 'hi-IN' : 'en-IN'
    utterance.rate = speechRate === 'slow' ? 0.8 : speechRate === 'fast' ? 1.15 : 0.95
    utterance.onstart = () => setIsSpeaking(true)
    utterance.onend = () => setIsSpeaking(false)
    utterance.onerror = () => setIsSpeaking(false)

    window.speechSynthesis.cancel()
    window.speechSynthesis.speak(utterance)
  }, [copy, language])

  useEffect(() => {
    if (!showResult || !analysisResult) return undefined
    speakResult(analysisResult)
    return () => window.speechSynthesis?.cancel()
  }, [analysisResult, showResult, speakResult])

  const toggleResultSpeech = () => {
    if (!window.speechSynthesis || !analysisResult) return
    if (isSpeaking || window.speechSynthesis.speaking || window.speechSynthesis.pending) {
      window.speechSynthesis.cancel()
      setIsSpeaking(false)
      return
    }
    speakResult(analysisResult)
  }

  const resetFollowUpChat = () => {
    followUpSessionRef.current += 1
    setFollowUpMessages([])
    setFollowUpQuestion('')
    setFollowUpBusy(false)
    setFollowUpError('')
    setHistorySaveStatus('')
  }

  const persistScanHistory = async (record, options) => {
    setHistorySaveStatus('saving')
    try {
      await saveScanHistory(record, options)
      setHistorySaveStatus('saved')
    } catch {
      setHistorySaveStatus('error')
    }
  }

  const persistScanArchive = async (record, options) => {
    setHistorySaveStatus('saving')
    try {
      await saveScanArchive(record, options)
      setHistorySaveStatus('saved')
    } catch {
      setHistorySaveStatus('error')
    }
  }

  const sendFollowUpQuestion = async (event) => {
    event?.preventDefault()
    const question = followUpQuestion.trim()
    if (!analysisResult || !question || followUpBusy) return
    if (!isAuthenticated) {
      setFollowUpError(copy.chatSignIn)
      return
    }
    if (!analysisResult.scanId || !analysisResult.persisted || !analysisResult.chatAvailable) {
      setFollowUpError(analysisResult.persisted ? copy.chatNeedsOwnedScan : copy.chatNotSaved)
      return
    }

    const sessionId = followUpSessionRef.current
    setFollowUpError('')
    setFollowUpBusy(true)

    try {
      const response = await apiPostDetectionChat(analysisResult.scanId, question, language)
      if (sessionId !== followUpSessionRef.current) return
      const completedConversation = (response?.data?.messages || []).map((message) => ({
        id: message._id || `${message.sender}-${++followUpMessageIdRef.current}`,
        sender: message.sender,
        text: message.text,
      }))
      if (!response?.data?.reply) throw new Error(copy.followUpError)
      setFollowUpMessages(completedConversation)
      setFollowUpQuestion('')
      await persistScanArchive(analysisResult, { conversation: completedConversation })
    } catch (error) {
      if (sessionId === followUpSessionRef.current) {
        setFollowUpError(error.message || copy.followUpError)
      }
    } finally {
      if (sessionId === followUpSessionRef.current) setFollowUpBusy(false)
    }
  }

  const choosePhoto = (photo) => {
    resetFollowUpChat()
    window.clearTimeout(analysisTimer.current)
    setIsAnalyzing(false)
    setSelectedPhoto(photo)
    setFileError('')
    setAnalysisError('')
    setAnalysisResult(null)
    setShowResult(false)
  }

  const applyFile = (file) => {
    setFileError('')
    if (!file) return
    if (file.size > 5 * 1024 * 1024) {
      setFileError(copy.fileTooLarge)
      return
    }
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setFileError(copy.fileTypeError)
      return
    }
    choosePhoto({
      name: file.name,
      src: URL.createObjectURL(file),
      objectUrl: true,
      file,
    })
  }

  const handleFileChange = (event) => {
    applyFile(event.target.files?.[0])
    event.target.value = ''
  }

  const chooseSample = (sample, index) => {
    setSelectedCrop(sample.crop)
    choosePhoto({
      name: copy.sampleFileNames[index],
      variant: sample.variant,
      sample: true,
    })
  }

  const removePhoto = () => {
    resetFollowUpChat()
    window.clearTimeout(analysisTimer.current)
    setSelectedPhoto(null)
    setIsAnalyzing(false)
    setAnalysisError('')
    setAnalysisResult(null)
    setShowResult(false)
    setFileError('')
  }

  const startAnalysis = async () => {
    if (!selectedPhoto || isAnalyzing) return
    resetFollowUpChat()
    window.clearTimeout(analysisTimer.current)
    setIsAnalyzing(true)
    setShowResult(false)
    setAnalysisResult(null)
    setAnalysisError('')

    if (!selectedPhoto.file) {
      setIsAnalyzing(false)
      setAnalysisError(copy.sampleNoPrediction)
      return
    }

    try {
      const result = await analyzeLeafImage({
        file: selectedPhoto.file,
        cropType: selectedCrop,
        language,
        previewUrl: selectedPhoto.src,
      })
      setAnalysisResult(result)
      setShowResult(true)
      await persistScanHistory(result, { imageFile: selectedPhoto.file })
    } catch (error) {
      setAnalysisError(error.message || copy.resultPlaceholder)
    } finally {
      setIsAnalyzing(false)
    }
  }

  const handleDrop = (event) => {
    event.preventDefault()
    setIsDragging(false)
    applyFile(event.dataTransfer.files?.[0])
  }

  const selectLanguage = (nextLanguage) => {
    setLanguage(nextLanguage)
    setLanguageMenuOpen(false)
  }

  const sidebar = (
    <aside className={`dashboard-sidebar${mobileMenuOpen ? ' is-open' : ''}`}>
      <Link to="/" className="dashboard-brand" onClick={() => setMobileMenuOpen(false)}>
        <span className="dashboard-brand-mark"><Icon name="leaf" size={20} /></span>
        <span className="dashboard-brand-name">ShetiMitra AI</span>
      </Link>
      <nav className="dashboard-sidebar-nav" aria-label="Main navigation">
        {navItems.map((item, index) => (
          <NavLink
            key={item.key}
            to={item.to}
            end={item.end}
            onClick={() => setMobileMenuOpen(false)}
            className={({ isActive }) => `dashboard-nav-link${isActive ? ' is-active' : ''}`}
            style={{ '--nav-index': index }}
          >
            <Icon name={item.icon} size={17} />
            <span>{copy.nav[item.key]}</span>
          </NavLink>
        ))}
      </nav>
      <p className="dashboard-sidebar-slogan">{copy.slogan}</p>
    </aside>
  )

  const mobileNav = (
    <nav className="dashboard-mobile-nav" aria-label="Mobile navigation">
      {mobileNavItems.map((item) => (
        <NavLink
          key={item.key}
          to={item.to}
          end={item.end}
          className={({ isActive }) => `dashboard-mobile-link${isActive ? ' is-active' : ''}`}
          aria-label={copy.mobileNav[item.key]}
        >
          <Icon name={item.icon} size={19} />
          <span>{copy.mobileNav[item.key]}</span>
        </NavLink>
      ))}
    </nav>
  )

  return (
    <div className="dashboard-app scan-app">
      {sidebar}
      {mobileMenuOpen && (
        <button
          type="button"
          className="dashboard-sidebar-backdrop"
          aria-label={copy.close}
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      <header className="dashboard-topbar">
        <Link to="/" className="dashboard-mobile-brand">
          <span className="dashboard-brand-mark"><Icon name="leaf" size={18} /></span>
          <span>ShetiMitra AI</span>
        </Link>
        <button
          type="button"
          className="dashboard-menu-toggle"
          aria-label={copy.mobileMenu}
          aria-expanded={mobileMenuOpen}
          onClick={() => setMobileMenuOpen((open) => !open)}
        >
          <Icon name={mobileMenuOpen ? 'x' : 'menu'} size={20} />
        </button>

        <label className="dashboard-search">
          <Icon name="search" size={16} />
          <input type="search" placeholder={copy.search} />
        </label>

        <div className="dashboard-topbar-actions">
          <div className="dashboard-language-menu">
            <button
              type="button"
              className={`dashboard-language-trigger${languageMenuOpen ? ' is-open' : ''}`}
              aria-expanded={languageMenuOpen}
              onClick={() => setLanguageMenuOpen((open) => !open)}
            >
              <Icon name="globe" size={15} />
              <span>{languageNames[language] || languageNames.en}</span>
              <Icon name="chevronDown" size={13} />
            </button>
            {languageMenuOpen && (
              <div className="dashboard-language-dropdown">
                {Object.entries(languageNames).map(([code, name]) => (
                  <button
                    key={code}
                    type="button"
                    className={language === code ? 'is-selected' : ''}
                    onClick={() => selectLanguage(code)}
                  >
                    {name}
                    {language === code && <Icon name="check" size={14} />}
                  </button>
                ))}
              </div>
            )}
          </div>
          <Link to="/settings" className="dashboard-profile">
            <span className="dashboard-avatar"><Icon name="user" size={15} /></span>
            <span>{copy.farmer}</span>
            <Icon name="chevronDown" size={13} />
          </Link>
        </div>
      </header>

      <div className={`dashboard-content scan-content${selectedPhoto ? ' has-scan-photo' : ''}`}>
        <main className="dashboard-main-column scan-main-column">
          <header className="scan-page-heading">
            <div className="scan-title-icon"><Icon name="scan" size={19} /></div>
            <div>
              <h1>{copy.pageTitle}</h1>
              <p>{copy.pageSubtitle}</p>
            </div>
          </header>

          <section className="scan-step-card scan-step-crop" aria-labelledby="scan-step-crop-title">
            <div className="scan-step-heading">
              <span className="scan-step-number">01</span>
              <h2 id="scan-step-crop-title">{copy.stepCrop}</h2>
            </div>
            <div className="scan-crop-pills" role="group" aria-label={copy.stepCrop}>
              {cropIds.map((crop) => (
                <button
                  key={crop}
                  type="button"
                  className={`scan-crop-pill${selectedCrop === crop ? ' is-selected' : ''}`}
                  aria-pressed={selectedCrop === crop}
                  onClick={() => {
                    window.clearTimeout(analysisTimer.current)
                    setIsAnalyzing(false)
                    setSelectedCrop(crop)
                    setAnalysisError('')
                    setAnalysisResult(null)
                    setShowResult(false)
                    resetFollowUpChat()
                  }}
                >
                  <Icon name="sprout" size={15} />
                  {copy.crops[crop]}
                </button>
              ))}
            </div>
          </section>

          <section className="scan-step-card scan-step-photo" aria-labelledby="scan-step-photo-title">
            <div className="scan-step-heading">
              <span className="scan-step-number">02</span>
              <h2 id="scan-step-photo-title">{copy.stepPhoto}</h2>
            </div>

            <input
              ref={galleryInput}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              hidden
              onChange={handleFileChange}
            />
            <input
              ref={cameraInput}
              type="file"
              accept="image/*"
              capture="environment"
              hidden
              onChange={handleFileChange}
            />

            {selectedPhoto ? (
              <div className="scan-selected-photo">
                <div className="scan-photo-preview">
                  {selectedPhoto.sample ? (
                    <LeafArtwork variant={selectedPhoto.variant} />
                  ) : (
                    <img src={selectedPhoto.src} alt={copy.photoName} />
                  )}
                </div>
                <div className="scan-photo-file">
                  <Icon name="leaf" size={17} />
                  <div>
                    <strong>{selectedPhoto.name}</strong>
                    <small>{copy.photoName}</small>
                  </div>
                  <button
                    type="button"
                    className="scan-remove-photo"
                    aria-label={copy.removePhoto}
                    onClick={removePhoto}
                  >
                    <Icon name="x" size={17} />
                  </button>
                </div>
              </div>
            ) : (
              <div
                className={`scan-upload-zone${isDragging ? ' is-dragging' : ''}`}
                onDragOver={(event) => {
                  event.preventDefault()
                  setIsDragging(true)
                }}
                onDragLeave={(event) => {
                  if (event.currentTarget === event.target) setIsDragging(false)
                }}
                onDrop={handleDrop}
              >
                <span className="scan-upload-icon"><Icon name="upload" size={23} /></span>
                <p className="scan-upload-instruction">{copy.uploadInstruction}</p>
                <p className="scan-upload-guidance">{copy.uploadGuidance}</p>
                <div className="scan-upload-actions">
                  <button
                    type="button"
                    className="scan-button scan-button-green"
                    onClick={() => galleryInput.current?.click()}
                  >
                    <Icon name="upload" size={16} />{copy.gallery}
                  </button>
                  <button
                    type="button"
                    className="scan-button scan-button-outline"
                    onClick={() => setCameraOpen(true)}
                  >
                    <Icon name="camera" size={16} />{copy.takePhoto}
                  </button>
                </div>
              </div>
            )}

            {fileError && <p className="scan-file-error" role="alert">{fileError}</p>}
            {analysisError && <p className="scan-file-error" role="alert">{analysisError}</p>}

            <div className="scan-samples">
              <span className="scan-samples-label">{copy.samplePrompt}</span>
              <div className="scan-sample-list">
                {sampleLeaves.map((sample, index) => (
                  <SampleLeaf
                    key={sample.id}
                    variant={sample.variant}
                    name={copy.sampleNames[index]}
                    selected={selectedPhoto?.sample && selectedPhoto.variant === sample.variant}
                    onSelect={() => chooseSample(sample, index)}
                  />
                ))}
              </div>
            </div>

            <button
              type="button"
              className="scan-button scan-analyze-button"
              disabled={!selectedPhoto || isAnalyzing}
              onClick={startAnalysis}
            >
              <Icon name="scan" size={17} />
              {isAnalyzing ? copy.analyzing : copy.analyze}
            </button>
          </section>

          <section className="scan-step-card scan-step-result" aria-labelledby="scan-step-result-title">
            <div className="scan-step-heading">
              <span className="scan-step-number">03</span>
              <h2 id="scan-step-result-title">{copy.stepResult}</h2>
            </div>

            {selectedPhoto ? (
              <div className="scan-result-content">
                <div className="scan-result-photo-column">
                  <div className="scan-result-image">
                    {selectedPhoto.sample ? (
                      <LeafArtwork variant={selectedPhoto.variant} />
                    ) : (
                      <img src={selectedPhoto.src} alt={copy.photoName} />
                    )}
                  </div>
                  <div className="scan-result-photo-actions">
                    <button
                      type="button"
                      className="scan-button scan-button-light"
                      onClick={() => galleryInput.current?.click()}
                    >
                      <Icon name="upload" size={15} />{copy.changePhoto}
                    </button>
                    {!showResult && (
                      <>
                        <button
                          type="button"
                          className="scan-button scan-button-green"
                          onClick={startAnalysis}
                          disabled={isAnalyzing}
                        >
                          <Icon name="scan" size={15} />
                          {isAnalyzing ? copy.analyzing : copy.analyze}
                        </button>
                      </>
                    )}
                  </div>
                </div>

                <section className="scan-result-chat-panel" aria-label={copy.followUpTitle}>
                  <div className="scan-result-chat-header">
                    <div className="scan-result-chat-heading">
                      <span className="dashboard-panel-icon"><Icon name="sparkles" size={16} /></span>
                      <div>
                        <h3>{copy.followUpTitle}</h3>
                        <p>
                          {analysisResult
                            ? `${analysisResult.diseaseName} · ${copy.confidence}: ${analysisResult.confidence ?? 0}%`
                            : copy.followUpAnalyzeFirst}
                        </p>
                      </div>
                    </div>
                    {showResult && window.speechSynthesis && (
                      <button
                        type="button"
                        className="scan-button scan-button-light scan-chat-listen-button"
                        onClick={toggleResultSpeech}
                      >
                        <Icon name={isSpeaking ? 'pause' : 'volume'} size={15} />
                        {isSpeaking ? copy.stopResultSpeech : copy.listenResult}
                      </button>
                    )}
                    {showResult && analysisResult && (
                      <Link
                        to={`/result/${analysisResult.scanId || analysisResult.id}`}
                        state={{ result: analysisResult }}
                        className="scan-button scan-button-green"
                      >
                        {copy.askAboutDisease}
                      </Link>
                    )}
                  </div>
                  <div className="scan-followup-log scan-result-chat-log" role="log" aria-live="polite">
                    {analysisResult ? (
                      <article className={`scan-followup-message scan-result-diagnosis${isUncertainResult ? ' is-uncertain' : ''}`}>
                        <strong>{copy.advisoryAssistant}</strong>
                        <div className="scan-advisory-sections">
                          {getResultSections(analysisResult, copy).map((section) => (
                            <div className="scan-advisory-section" key={section.title}>
                              <strong>{section.title}</strong>
                              <p>{section.text}</p>
                            </div>
                          ))}
                        </div>
                        {(analysisResult?.predictions || []).length > 1 && (
                          <div className="scan-result-chat-predictions">
                            <strong>{copy.predictions}</strong>
                            <p>
                              {analysisResult.predictions
                                .map((prediction) => `${prediction.name} (${prediction.score}%)`)
                                .join(' · ')}
                            </p>
                          </div>
                        )}
                        <div className="scan-result-chat-safety">
                          <Icon name="info" size={14} />
                          <p>{copy.safety}</p>
                        </div>
                      </article>
                    ) : (
                      <p className="scan-followup-empty">{copy.followUpAnalyzeFirst}</p>
                    )}
                    {followUpMessages.map((message) => (
                      <div
                        className={`scan-followup-message${message.sender === 'user' ? ' is-user' : ''}`}
                        key={message.id}
                      >
                        <p>{message.text}</p>
                        {message.isOffline && <small>{copy.followUpOffline}</small>}
                      </div>
                    ))}
                    {followUpBusy && <p className="scan-followup-thinking">{copy.followUpThinking}</p>}
                    <div ref={followUpLogEndRef} />
                  </div>
                  {followUpError && <p className="scan-followup-error" role="alert">{followUpError}</p>}
                  {followUpError && followUpQuestion.trim() && (
                    <button
                      type="button"
                      className="scan-button scan-button-light"
                      onClick={sendFollowUpQuestion}
                      disabled={followUpBusy}
                    >
                      {copy.followUpRetry}
                    </button>
                  )}
                  {analysisResult && !isAuthenticated && (
                    <p className="scan-followup-error">
                      {copy.chatSignIn} <Link to="/auth">{copy.signIn}</Link>
                    </p>
                  )}
                  {analysisResult && isAuthenticated && !analysisResult.persisted && (
                    <p className="scan-followup-error" role="alert">{copy.chatNotSaved}</p>
                  )}
                  {analysisResult && isAuthenticated && analysisResult.persisted && !analysisResult.chatAvailable && (
                    <p className="scan-followup-error" role="alert">{copy.chatNeedsOwnedScan}</p>
                  )}
                  {historySaveStatus && (
                    <p
                      className={historySaveStatus === 'error' ? 'scan-followup-error' : 'scan-followup-saved'}
                      role={historySaveStatus === 'error' ? 'alert' : 'status'}
                    >
                      {historySaveStatus === 'saving'
                        ? copy.historySaving
                        : historySaveStatus === 'saved'
                        ? copy.historySaved
                        : copy.historySaveError}
                    </p>
                  )}
                  {(fileError || analysisError) && (
                    <p className="scan-followup-error" role="alert">{fileError || analysisError}</p>
                  )}
                  <form className="scan-followup-form" onSubmit={sendFollowUpQuestion}>
                    <textarea
                      aria-label={copy.followUpPlaceholder}
                      value={followUpQuestion}
                      onChange={(event) => setFollowUpQuestion(event.target.value)}
                      placeholder={copy.followUpPlaceholder}
                      rows={2}
                      maxLength={500}
                      disabled={!analysisResult || isAnalyzing || followUpBusy || !isAuthenticated || !analysisResult.persisted || !analysisResult.chatAvailable}
                    />
                    <button
                      type="submit"
                      className="scan-button scan-button-green"
                      disabled={!analysisResult || isAnalyzing || followUpBusy || !followUpQuestion.trim() || !isAuthenticated || !analysisResult.persisted || !analysisResult.chatAvailable}
                    >
                      {copy.followUpSend}<Icon name="arrow" size={15} />
                    </button>
                    <Link
                      to="/assistant"
                      state={{
                        scanId: analysisResult?.scanId,
                        result: analysisResult,
                      }}
                      className="scan-button scan-button-purple scan-chat-mic-button"
                      aria-label={copy.askVoice}
                      title={copy.askVoice}
                    >
                      <Icon name="mic" size={16} />
                    </Link>
                  </form>
                </section>
              </div>
            ) : (
              <div className="scan-result-empty">
                <span><Icon name="sparkles" size={19} /></span>
                <p>{selectedPhoto ? copy.resultPlaceholder : copy.noPhoto}</p>
              </div>
            )}
          </section>
        </main>

        <aside className="dashboard-right-panel scan-right-panel">
          <section className="dashboard-panel-card dashboard-language-card">
            <div className="dashboard-panel-heading">
              <span className="dashboard-panel-icon"><Icon name="globe" size={16} /></span>
              <h2>{copy.languages}</h2>
            </div>
            <div className="dashboard-language-options">
              {Object.entries(languageNames).map(([code, name]) => (
                <button
                  key={code}
                  type="button"
                  className={language === code ? 'is-selected' : ''}
                  aria-pressed={language === code}
                  onClick={() => selectLanguage(code)}
                >
                  {name}
                  {language === code && <Icon name="check" size={13} />}
                </button>
              ))}
            </div>
          </section>

          <section className="dashboard-panel-card scan-photo-tips">
            <div className="dashboard-panel-heading">
              <span className="dashboard-panel-icon tips-icon"><Icon name="camera" size={16} /></span>
              <h2>{copy.photoTips}</h2>
            </div>
            <ul className="dashboard-tips-list">
              {copy.photoTipsList.map((tip, index) => (
                <li key={tip}>
                  <span className={`dashboard-tip-icon tip-${index}`}>
                    <Icon name={['sun', 'scan', 'leaf', 'info'][index]} size={14} />
                  </span>
                  <p>{tip}</p>
                </li>
              ))}
            </ul>
          </section>
        </aside>
      </div>

      {mobileNav}

      {cameraOpen && (
        <div
          className="scan-modal-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setCameraOpen(false)
          }}
        >
          <section className="scan-camera-modal" role="dialog" aria-modal="true" aria-labelledby="scan-camera-title">
            <button
              type="button"
              className="scan-modal-close"
              aria-label={copy.close}
              onClick={() => setCameraOpen(false)}
            >
              <Icon name="x" size={17} />
            </button>
            <span className="scan-camera-modal-icon"><Icon name="camera" size={21} /></span>
            <h2 id="scan-camera-title">{copy.cameraTitle}</h2>
            <p>{copy.cameraReady}</p>
            <div className="scan-camera-preview" aria-label={copy.cameraPreview}>
              <LeafArtwork variant="tomato" />
              <span><Icon name="scan" size={16} />{copy.cameraPreview}</span>
            </div>
            <button
              type="button"
              className="scan-button scan-button-green scan-capture-button"
              onClick={() => {
                setCameraOpen(false)
                cameraInput.current?.click()
              }}
            >
              <Icon name="camera" size={17} />{copy.cameraCapture}
            </button>
            <button
              type="button"
              className="scan-camera-gallery-link"
              onClick={() => {
                setCameraOpen(false)
                cameraInput.current?.click()
              }}
            >
              {copy.gallery}
            </button>
          </section>
        </div>
      )}

      {isAnalyzing && (
        <div className="scan-modal-backdrop" role="presentation">
          <section className="scan-loading-modal" role="dialog" aria-modal="true" aria-live="polite">
            <span className="scan-loading-spinner" />
            <h2>{copy.loadingMessage}</h2>
            <p>{copy.uploadInstruction}</p>
          </section>
        </div>
      )}

    </div>
  )
}
