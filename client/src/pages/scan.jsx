import { useEffect, useRef, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { Icon } from '../components/Icons.jsx'
import { useLanguage } from '../i18n.jsx'
import { analyzeLeafImage } from '../services/detectionService.js'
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

const cropIds = ['tomato', 'potato', 'cotton', 'chilli', 'brinjal']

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
      chilli: 'Chilli',
      brinjal: 'Brinjal',
    },
    uploadInstruction: 'Upload a clear photo of the affected leaf',
    uploadGuidance: 'JPG, PNG - Max 5MB - Take in daylight for best result',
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
    fileTypeError: 'Choose a JPG or PNG image.',
    noPhoto: 'Add a leaf photo to start your scan.',
    resultPlaceholder: 'Your AI result will appear here after analysis.',
    earlyBlight: 'Early Blight',
    confidence: 'Confidence',
    symptom: 'Brown spots with yellow edges on lower leaves. Spreads in humid weather.',
    predictions: 'Top 3 Predictions',
    septoria: 'Septoria Leaf Spot',
    healthy: 'Healthy',
    safety: 'AI is 86% confident. Expert verification recommended before spraying.',
    advisory: 'View Full Advisory',
    askVoice: 'Ask Voice Assistant',
    scanAnother: 'Scan Another Leaf',
    saveHistory: 'Save to History',
    savedHistory: 'Saved to History',
    saveToast: 'Saved to History',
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
      chilli: 'मिर्च',
      brinjal: 'बैंगन',
    },
    uploadInstruction: 'प्रभावित पत्ती की साफ फोटो अपलोड करें',
    uploadGuidance: 'JPG, PNG - अधिकतम 5MB - अच्छे नतीजे के लिए दिन में फोटो लें',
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
    fileTypeError: 'JPG या PNG फोटो चुनें।',
    noPhoto: 'जांच शुरू करने के लिए पत्ती की फोटो जोड़ें।',
    resultPlaceholder: 'जांच के बाद आपका AI परिणाम यहां दिखेगा।',
    earlyBlight: 'अर्ली ब्लाइट',
    confidence: 'विश्वास',
    symptom: 'निचली पत्तियों पर पीले किनारों वाले भूरे धब्बे। नमी वाले मौसम में फैलता है।',
    predictions: 'शीर्ष 3 अनुमान',
    septoria: 'सेप्टोरिया लीफ स्पॉट',
    healthy: 'स्वस्थ',
    safety: 'AI का भरोसा 86% है। छिड़काव से पहले विशेषज्ञ से जांच कराएं।',
    advisory: 'पूरी सलाह देखें',
    askVoice: 'वॉइस असिस्टेंट से पूछें',
    scanAnother: 'दूसरी पत्ती जांचें',
    saveHistory: 'इतिहास में सेव करें',
    savedHistory: 'इतिहास में सेव हुआ',
    saveToast: 'इतिहास में सेव हुआ',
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
      chilli: 'मिरची',
      brinjal: 'वांगी',
    },
    uploadInstruction: 'प्रभावित पानाचा स्पष्ट फोटो अपलोड करा',
    uploadGuidance: 'JPG, PNG - कमाल 5MB - चांगल्या निकालासाठी दिवसा फोटो घ्या',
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
    fileTypeError: 'JPG किंवा PNG फोटो निवडा.',
    noPhoto: 'तपासणी सुरू करण्यासाठी पानाचा फोटो जोडा.',
    resultPlaceholder: 'तपासणीनंतर तुमचा AI निकाल येथे दिसेल.',
    earlyBlight: 'अर्ली ब्लाइट',
    confidence: 'विश्वास',
    symptom: 'खालच्या पानांवर पिवळ्या कडा असलेले तपकिरी डाग. दमट हवेत पसरतो.',
    predictions: 'शीर्ष ३ अंदाज',
    septoria: 'सेप्टोरिया लीफ स्पॉट',
    healthy: 'निरोगी',
    safety: 'AI ला 86% खात्री आहे. फवारणीपूर्वी तज्ज्ञांकडून खात्री करून घ्या.',
    advisory: 'संपूर्ण सल्ला पाहा',
    askVoice: 'आवाज सहाय्यकाला विचारा',
    scanAnother: 'दुसरे पान तपासा',
    saveHistory: 'इतिहासात जतन करा',
    savedHistory: 'इतिहासात जतन केले',
    saveToast: 'इतिहासात जतन केले',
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

export default function ScanPage() {
  const { language, setLanguage } = useLanguage()
  const copy = copyByLanguage[language] || copyByLanguage.en
  const [selectedCrop, setSelectedCrop] = useState('tomato')
  const [selectedPhoto, setSelectedPhoto] = useState(null)
  const [fileError, setFileError] = useState('')
  const [isDragging, setIsDragging] = useState(false)
  const [showResult, setShowResult] = useState(false)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [analysisResult, setAnalysisResult] = useState(null)
  const [analysisError, setAnalysisError] = useState('')
  const [cameraOpen, setCameraOpen] = useState(false)
  const [saved, setSaved] = useState(false)
  const [toast, setToast] = useState('')
  const [languageMenuOpen, setLanguageMenuOpen] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const galleryInput = useRef(null)
  const cameraInput = useRef(null)
  const analysisTimer = useRef(null)
  const toastTimer = useRef(null)

  useEffect(() => {
    if (!selectedPhoto?.objectUrl) return undefined
    return () => URL.revokeObjectURL(selectedPhoto.src)
  }, [selectedPhoto])

  useEffect(() => () => {
    window.clearTimeout(analysisTimer.current)
    window.clearTimeout(toastTimer.current)
  }, [])

  const showToast = (message) => {
    window.clearTimeout(toastTimer.current)
    setToast(message)
    toastTimer.current = window.setTimeout(() => setToast(''), 2000)
  }

  const choosePhoto = (photo) => {
    window.clearTimeout(analysisTimer.current)
    setIsAnalyzing(false)
    setSelectedPhoto(photo)
    setFileError('')
    setAnalysisError('')
    setAnalysisResult(null)
    setShowResult(false)
    setSaved(false)
  }

  const applyFile = (file) => {
    setFileError('')
    if (!file) return
    if (file.size > 5 * 1024 * 1024) {
      setFileError(copy.fileTooLarge)
      return
    }
    if (file.type !== 'image/jpeg' && file.type !== 'image/png') {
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
    window.clearTimeout(analysisTimer.current)
    setSelectedPhoto(null)
    setIsAnalyzing(false)
    setAnalysisError('')
    setAnalysisResult(null)
    setShowResult(false)
    setSaved(false)
    setFileError('')
  }

  const startAnalysis = async () => {
    if (!selectedPhoto || isAnalyzing) return
    window.clearTimeout(analysisTimer.current)
    setIsAnalyzing(true)
    setShowResult(false)
    setAnalysisResult(null)
    setAnalysisError('')

    if (!selectedPhoto.file) {
      setIsAnalyzing(false)
      setAnalysisResult({
        cropType: `${selectedCrop[0].toUpperCase()}${selectedCrop.slice(1)}`,
        diseaseName: copy.earlyBlight,
        confidence: 86,
        status: 'high',
        simpleSummary: copy.symptom,
        symptoms: copy.symptom,
        predictions: [
          { name: copy.earlyBlight, score: 86 },
          { name: copy.septoria, score: 9 },
          { name: copy.healthy, score: 5 },
        ],
        isMockData: true,
      })
      setShowResult(true)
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

  const captureSample = () => {
    const sample = sampleLeaves[0]
    setSelectedCrop(sample.crop)
    choosePhoto({
      name: 'camera-leaf-photo.jpg',
      variant: sample.variant,
      sample: true,
    })
    setCameraOpen(false)
  }

  const clearAndScanAgain = () => {
    removePhoto()
    window.scrollTo({ top: 0, behavior: 'smooth' })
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

      <div className="dashboard-content scan-content">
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
                    setSaved(false)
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
              accept="image/jpeg,image/png"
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

            {showResult && selectedPhoto ? (
              <div className="scan-result-content">
                <div className="scan-result-main">
                  <div className="scan-result-image">
                    {selectedPhoto.sample ? (
                      <LeafArtwork variant={selectedPhoto.variant} />
                    ) : (
                      <img src={selectedPhoto.src} alt={copy.photoName} />
                    )}
                  </div>
                  <div className="scan-diagnosis">
                    <div className="scan-diagnosis-topline">
                      <span className="scan-disease-badge"><Icon name="leaf" size={14} />{analysisResult?.diseaseName || copy.resultPlaceholder}</span>
                      <div className="scan-confidence">
                        <span>{copy.confidence}</span>
                        <strong>{analysisResult?.confidence ?? 0}%</strong>
                      </div>
                    </div>
                    <div className="scan-confidence-track"><span style={{ width: `${analysisResult?.confidence ?? 0}%` }} /></div>
                    <p className="scan-symptom-text">{analysisResult?.symptoms || analysisResult?.simpleSummary || copy.resultPlaceholder}</p>
                  </div>
                </div>

                <div className="scan-predictions">
                  <h3>{copy.predictions}</h3>
                  {(analysisResult?.predictions || []).map((prediction, index) => (
                    <div className="scan-prediction-row" key={`${prediction.name}-${index}`}>
                      <div className="scan-prediction-label">
                        <span>{prediction.name}</span>
                        <strong>{prediction.score}%</strong>
                      </div>
                      <div className={`scan-prediction-track prediction-${index === 0 ? 'green' : 'amber'}`}>
                        <span style={{ width: `${prediction.score}%` }} />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="scan-safety-note">
                  <Icon name="info" size={17} />
                  <p>{copy.safety}</p>
                </div>

                <div className="scan-result-actions">
                  <Link
                    to="/result"
                    state={{ result: analysisResult }}
                    className="scan-button scan-button-green"
                  >
                    {copy.advisory}<Icon name="arrow" size={14} />
                  </Link>
                  <Link to="/assistant" className="scan-button scan-button-purple">
                    <Icon name="mic" size={15} />{copy.askVoice}
                  </Link>
                </div>

                <div className="scan-result-secondary-actions">
                  <button type="button" className="scan-button scan-button-light" onClick={clearAndScanAgain}>
                    <Icon name="refresh" size={15} />{copy.scanAnother}
                  </button>
                  <button
                    type="button"
                    className={`scan-button scan-button-light${saved ? ' is-saved' : ''}`}
                    onClick={() => {
                      setSaved(true)
                      showToast(copy.saveToast)
                    }}
                  >
                    <Icon name={saved ? 'check' : 'history'} size={15} />
                    {saved ? copy.savedHistory : copy.saveHistory}
                  </button>
                </div>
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
            <button type="button" className="scan-button scan-button-green scan-capture-button" onClick={captureSample}>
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

      {toast && <div className="dashboard-toast" role="status">{toast}</div>}
    </div>
  )
}
