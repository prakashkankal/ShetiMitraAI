import { useEffect, useRef, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { Icon } from '../components/Icons.jsx'
import { useLanguage } from '../i18n.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { fetchDiagnosisHistory } from '../services/detectionService.js'
import './dashboard.css'

const translations = {
  en: {
    home: 'Home',
    voice: 'Voice Help',
    detect: 'Detect Disease',
    guide: 'Crop Guide',
    profile: 'Profile',
    weather: 'Weather',
    history: 'History',
    settings: 'Settings',
    welcome: 'Welcome to',
    title: 'ShetiMitra AI',
    subtitle: 'Your AI-Powered Crop Health Companion',
    tagline: 'Detect • Diagnose • Get Expert Advice • In Your Language',
    search: 'Search crops, diseases...',
    farmer: 'Farmer',
    detectTitle: 'Detect Disease',
    detectDesc: 'Upload a leaf photo for a quick crop health check.',
    upload: 'Upload Image',
    voiceTitle: 'Voice Assistant',
    voiceDesc: 'Ask farming questions in your own language.',
    speak: 'Start Speaking',
    weatherTitle: 'Weather & Risk',
    weatherDesc: 'See local forecasts and prepare your crops.',
    forecast: 'View Forecast',
    advisoryTitle: 'Advisory & Treatment',
    advisoryDesc: 'Get clear guidance for healthier crops.',
    advice: 'View Advice',
    activity: 'Recent Activity',
    confidence: 'Confidence',
    tomato: 'Tomato',
    earlyBlight: 'Early Blight',
    septoria: 'Septoria',
    healthy: 'Healthy',
    cotton: 'Cotton',
    bollworm: 'Bollworm',
    dates: ['10 Nov', '09 Nov', '08 Nov', '06 Nov'],
    tips: 'Latest Tips',
    tipsList: [
      'Check the underside of leaves for early signs of pests.',
      'Water crops near the soil in the cool morning hours.',
      'Remove infected leaves and dispose of them away from the field.',
      'Rotate crops each season to help protect soil health.',
    ],
    footerLeft: 'Together for Sustainable Agriculture',
    footerRight: 'Farmers are the backbone of our nation',
    uploadTitle: 'Upload Leaf Photo',
    gallery: 'Upload from Gallery',
    camera: 'Take Photo',
    close: 'Close',
    opening: 'Opening...',
    selected: 'Photo selected',
    mobileMenu: 'Open navigation menu',
  },
  hi: {
    home: 'होम',
    voice: 'आवाज मदद',
    detect: 'रोग पहचान',
    guide: 'फसल सलाह',
    profile: 'प्रोफ़ाइल',
    advisory: 'रोग सलाह',
    weather: 'मौसम',
    history: 'इतिहास',
    settings: 'सेटिंग्स',
    welcome: 'स्वागत है',
    title: 'खेतीमित्र AI',
    subtitle: 'आपका AI फसल स्वास्थ्य साथी',
    tagline: 'पहचानें • जांचें • विशेषज्ञ सलाह पाएं • अपनी भाषा में',
    search: 'फसल या रोग खोजें...',
    farmer: 'किसान',
    detectTitle: 'रोग पहचानें',
    detectDesc: 'फसल की जांच के लिए पत्ती की फोटो अपलोड करें।',
    upload: 'फोटो अपलोड करें',
    voiceTitle: 'वॉइस असिस्टेंट',
    voiceDesc: 'अपनी भाषा में खेती से जुड़े सवाल पूछें।',
    speak: 'बोलना शुरू करें',
    weatherTitle: 'मौसम और जोखिम',
    weatherDesc: 'स्थानीय मौसम देखें और फसल की तैयारी करें।',
    forecast: 'मौसम देखें',
    advisoryTitle: 'सलाह और उपचार',
    advisoryDesc: 'स्वस्थ फसल के लिए आसान सलाह पाएं।',
    advice: 'सलाह देखें',
    activity: 'हाल की गतिविधि',
    confidence: 'विश्वास',
    tomato: 'टमाटर',
    earlyBlight: 'अर्ली ब्लाइट',
    septoria: 'सेप्टोरिया',
    healthy: 'स्वस्थ',
    cotton: 'कपास',
    bollworm: 'बॉलवर्म',
    dates: ['10 नव॰', '09 नव॰', '08 नव॰', '06 नव॰'],
    tips: 'ताजा सुझाव',
    tipsList: [
      'कीटों के शुरुआती संकेतों के लिए पत्तियों के नीचे देखें।',
      'सुबह ठंडे समय में मिट्टी के पास फसलों को पानी दें।',
      'संक्रमित पत्तियां हटाकर खेत से दूर नष्ट करें।',
      'मिट्टी की सेहत के लिए हर मौसम में फसल बदलें।',
    ],
    footerLeft: 'सतत कृषि के लिए साथ मिलकर',
    footerRight: 'किसान हमारे देश की रीढ़ हैं',
    uploadTitle: 'पत्ती की फोटो अपलोड करें',
    gallery: 'गैलरी से फोटो चुनें',
    camera: 'फोटो लें',
    close: 'बंद करें',
    opening: 'खोल रहे हैं...',
    selected: 'फोटो चुनी गई',
    mobileMenu: 'नेविगेशन मेनू खोलें',
  },
  mr: {
    home: 'मुख्यपृष्ठ',
    voice: 'आवाज मदत',
    detect: 'रोग तपासणी',
    guide: 'पीक माहिती',
    profile: 'प्रोफाइल',
    advisory: 'रोग सल्ला',
    weather: 'हवामान',
    history: 'इतिहास',
    settings: 'सेटिंग्ज',
    welcome: 'स्वागत आहे',
    title: 'शेतीमित्र AI',
    subtitle: 'तुमचा AI पीक आरोग्य सोबती',
    tagline: 'ओळखा • निदान करा • तज्ज्ञ सल्ला मिळवा • तुमच्या भाषेत',
    search: 'पीक किंवा रोग शोधा...',
    farmer: 'शेतकरी',
    detectTitle: 'रोग ओळखा',
    detectDesc: 'पिकाची तपासणी करण्यासाठी पानाचा फोटो अपलोड करा.',
    upload: 'फोटो अपलोड करा',
    voiceTitle: 'आवाज सहाय्यक',
    voiceDesc: 'तुमच्या भाषेत शेतीविषयक प्रश्न विचारा.',
    speak: 'बोलणे सुरू करा',
    weatherTitle: 'हवामान व जोखीम',
    weatherDesc: 'स्थानिक अंदाज पाहा आणि पिकांची तयारी करा.',
    forecast: 'अंदाज पाहा',
    advisoryTitle: 'सल्ला व उपचार',
    advisoryDesc: 'निरोगी पिकांसाठी सोपा मार्गदर्शन मिळवा.',
    advice: 'सल्ला पाहा',
    activity: 'अलीकडील हालचाली',
    confidence: 'विश्वास',
    tomato: 'टोमॅटो',
    earlyBlight: 'अर्ली ब्लाइट',
    septoria: 'सेप्टोरिया',
    healthy: 'निरोगी',
    cotton: 'कापूस',
    bollworm: 'बोंडअळी',
    dates: ['१० नोव्हें.', '०९ नोव्हें.', '०८ नोव्हें.', '०६ नोव्हें.'],
    tips: 'नवीन टिप्स',
    tipsList: [
      'किडींच्या सुरुवातीच्या खुणांसाठी पानांची खालची बाजू तपासा.',
      'थंड सकाळी पिकांना मुळाजवळ पाणी द्या.',
      'रोगट पाने काढून शेतापासून दूर नष्ट करा.',
      'जमिनीच्या आरोग्यासाठी प्रत्येक हंगामात पीक बदल करा.',
    ],
    footerLeft: 'शाश्वत शेतीसाठी एकत्र',
    footerRight: 'शेतकरी आपल्या राष्ट्राचा कणा आहेत',
    uploadTitle: 'पानाचा फोटो अपलोड करा',
    gallery: 'गॅलरीमधून फोटो निवडा',
    camera: 'फोटो काढा',
    close: 'बंद करा',
    opening: 'उघडत आहे...',
    selected: 'फोटो निवडला',
    mobileMenu: 'नेव्हिगेशन मेनू उघडा',
  },
}

const navItems = [
  { key: 'home', to: '/', icon: 'home', end: true },
  { key: 'detect', to: '/scan', icon: 'camera' },
  { key: 'voice', to: '/assistant', icon: 'mic' },
  { key: 'weather', to: '/weather', icon: 'weather' },
  { key: 'guide', to: '/guidance', icon: 'book' },
  { key: 'history', to: '/history', icon: 'history' },
  { key: 'profile', to: '/settings', icon: 'user' },
]

const tipsIcons = ['search', 'droplet', 'leaf', 'refresh']
const languageNames = { en: 'English', hi: 'हिंदी', mr: 'मराठी' }

export default function Dashboard() {
  const { language, setLanguage } = useLanguage()
  const { user, isAuthenticated, loading: authLoading } = useAuth()
  const copy = translations[language] || translations.en
  const [languageMenuOpen, setLanguageMenuOpen] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [activityItems, setActivityItems] = useState([])
  const [toast, setToast] = useState('')
  const toastTimer = useRef(null)

  useEffect(() => () => window.clearTimeout(toastTimer.current), [])

  useEffect(() => {
    if (authLoading) return

    let active = true
    fetchDiagnosisHistory({ isAuthenticated }).then((result) => {
      if (active) setActivityItems(result.items.slice(0, 4))
    })

    return () => {
      active = false
    }
  }, [authLoading, isAuthenticated])

  const showToast = (message = copy.opening) => {
    window.clearTimeout(toastTimer.current)
    setToast(message)
    toastTimer.current = window.setTimeout(() => setToast(''), 2000)
  }

  const selectLanguage = (nextLanguage) => {
    setLanguage(nextLanguage)
    setLanguageMenuOpen(false)
  }

  const mobileNav = (
    <nav className="dashboard-mobile-nav" aria-label="Mobile navigation">
      {[
        { key: 'home', to: '/', icon: 'home', end: true },
        { key: 'detect', to: '/scan', icon: 'camera' },
        { key: 'weather', to: '/weather', icon: 'weather' },
        { key: 'voice', to: '/assistant', icon: 'mic' },
        { key: 'settings', to: '/settings', icon: 'user' },
      ].map((item) => (
        <NavLink
          key={item.key}
          to={item.to}
          end={item.end}
          className={({ isActive }) => `dashboard-mobile-link${isActive ? ' is-active' : ''}`}
          aria-label={copy[item.key]}
        >
          <Icon name={item.icon} size={19} />
          <span>{copy[item.key]}</span>
        </NavLink>
      ))}
    </nav>
  )

  return (
    <div className="dashboard-app">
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
              <span>{copy[item.key]}</span>
            </NavLink>
          ))}
        </nav>

        <img
          className="sidebar-farmer-illustration"
          src="/assets/sidebar-farmer-quote.png"
          alt="Farmer in a field with the quote: Better information today, healthier crops tomorrow."
        />
      </aside>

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
            <span>{user?.name || copy.farmer}</span>
            <Icon name="chevronDown" size={13} />
          </Link>
        </div>
      </header>

      <div className="dashboard-content">
        <main className="dashboard-main-column">
          <section className="dashboard-hero" aria-label={copy.title}>
            <div className="dashboard-hero-copy">
              <p className="dashboard-eyebrow">{copy.welcome}</p>
              <h1>{copy.title}</h1>
              <p className="dashboard-hero-subtitle">{copy.subtitle}</p>
              <p className="dashboard-hero-tagline">{copy.tagline}</p>
            </div>
          </section>

          <section className="dashboard-action-grid" aria-label="Farm tools">
            {[
              { key: 'detect', to: '/scan', title: 'detectTitle', description: 'detectDesc', action: 'upload', icon: 'scan', tone: 'mint' },
              { key: 'voice', to: '/assistant', title: 'voiceTitle', description: 'voiceDesc', action: 'speak', icon: 'mic', tone: 'purple' },
              { key: 'weather', to: '/weather', title: 'weatherTitle', description: 'weatherDesc', action: 'forecast', icon: 'weather', tone: 'orange' },
              { key: 'advisory', to: '/guidance', title: 'advisoryTitle', description: 'advisoryDesc', action: 'advice', icon: 'book', tone: 'teal' },
            ].map((card) => (
              <article
                key={card.key}
                className={`dashboard-action-card tone-${card.tone}`}
              >
                <span className="dashboard-action-icon"><Icon name={card.icon} size={19} /></span>
                <h2>{copy[card.title]}</h2>
                <p>{copy[card.description]}</p>
                <Link
                  to={card.to}
                  className="dashboard-action-button"
                >
                  {copy[card.action]}
                  <Icon name="arrow" size={13} />
                </Link>
              </article>
            ))}
          </section>

          <section className="dashboard-activity" aria-labelledby="dashboard-activity-title">
            <div className="dashboard-section-heading">
              <h2 id="dashboard-activity-title">{copy.activity}</h2>
              <Link to="/history">{copy.history}<Icon name="arrow" size={13} /></Link>
            </div>
            <div className="dashboard-activity-grid">
              {activityItems.map((item) => (
                <article
                  key={item.id}
                  className="dashboard-activity-card"
                  onClick={() => showToast()}
                >
                  <span className={`dashboard-activity-leaf activity-${item.status === 'healthy' ? 'green' : item.status === 'uncertain' ? 'rose' : 'amber'}`}><Icon name="leaf" size={18} /></span>
                  <div className="dashboard-activity-copy">
                    <p className="dashboard-activity-crop">{item.cropType}</p>
                    <p className="dashboard-activity-disease">{item.diseaseName}</p>
                    <time>{new Date(item.createdAt).toLocaleDateString()}</time>
                  </div>
                  <span className={`dashboard-confidence confidence-${item.status === 'healthy' ? 'green' : item.status === 'uncertain' ? 'rose' : 'amber'}`}>{item.confidence}%</span>
                </article>
              ))}
            </div>
          </section>

          <footer className="dashboard-footer">
            <span>{copy.footerLeft}</span>
            <em>{copy.footerRight}</em>
          </footer>
        </main>

        <aside className="dashboard-right-panel">
          <section className="dashboard-panel-card dashboard-tips-card">
            <div className="dashboard-panel-heading">
              <span className="dashboard-panel-icon tips-icon"><Icon name="sparkles" size={16} /></span>
              <h2>{copy.tips}</h2>
            </div>
            <ul className="dashboard-tips-list">
              {copy.tipsList.map((tip, index) => (
                <li key={tip}>
                  <span className={`dashboard-tip-icon tip-${index}`}><Icon name={tipsIcons[index]} size={14} /></span>
                  <p>{tip}</p>
                </li>
              ))}
            </ul>
          </section>
        </aside>
      </div>

      {mobileNav}

      {toast && <div className="dashboard-toast" role="status">{toast}</div>}
    </div>
  )
}
