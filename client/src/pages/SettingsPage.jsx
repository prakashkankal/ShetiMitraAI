import { useState } from 'react'
import { Icon } from '../components/Icons.jsx'
import { useLanguage } from '../i18n.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { getLocalFarmProfile, saveLocalFarmProfile } from '../services/authService.js'

const DISTRICTS = [
  'Pune',
  'Nashik',
  'Kolhapur',
  'Solapur',
  'Ahmednagar',
  'Satara',
  'Sangli',
  'Jalgaon',
  'Nagpur',
  'Nanded',
]

const COPY = {
  en: {
    title: 'Profile & Settings',
    subtitle: 'Manage your farmer details, app language, and account.',
    userSection: 'Farmer Information',
    guestBadge: 'Guest Mode',
    signedInBadge: 'Signed In',
    nameLabel: 'Farmer Name',
    namePlaceholder: 'Enter your name',
    emailLabel: 'Email',
    districtLabel: 'District (for Weather)',
    saveDetails: 'Save Details',
    savedToast: 'Profile saved.',
    languageSection: 'Language',
    languageDesc: 'Choose the language for menus, advice, and voice help.',
    voiceRateLabel: 'Voice Guidance Speed',
    slow: 'Slow',
    normal: 'Normal',
    fast: 'Fast',
    accountTitle: 'Account Sign In',
    accountDesc: 'Sign in to save your leaf checks to your account across devices.',
    signInBtn: 'Sign In',
    registerBtn: 'Create Account',
    passwordLabel: 'Password',
    switchToRegister: 'New farmer? Create an account',
    switchToLogin: 'Already have an account? Sign in',
    logoutBtn: 'Logout',
    loggedOutToast: 'You have been logged out.',
    loggedInToast: 'Signed in successfully.',
    helplineNote: 'Need help? Call Toll-Free Kisan Call Center: 1800-180-1551',
  },
  mr: {
    title: 'प्रोफाइल आणि सेटिंग्ज',
    subtitle: 'तुमची माहिती, भाषा आणि खाते येथून व्यवस्थापित करा.',
    userSection: 'शेतकरी माहिती',
    guestBadge: 'अतिथी वापरकर्ता',
    signedInBadge: 'लॉगिन केलेले',
    nameLabel: 'शेतकऱ्याचे नाव',
    namePlaceholder: 'तुमचे नाव लिहा',
    emailLabel: 'ईमेल',
    districtLabel: 'जिल्हा (हवामानासाठी)',
    saveDetails: 'माहिती जतन करा',
    savedToast: 'माहिती जतन झाली.',
    languageSection: 'ॲपची भाषा',
    languageDesc: 'सर्व माहिती आणि आवाजासाठी तुमची भाषा निवडा.',
    voiceRateLabel: 'आवाजाचा वेग',
    slow: 'हळू',
    normal: 'सामान्य',
    fast: 'जलद',
    accountTitle: 'खाते लॉगिन',
    accountDesc: 'तुमच्या तपासण्या खात्यात जतन करण्यासाठी लॉगिन करा.',
    signInBtn: 'लॉगिन करा',
    registerBtn: 'नवीन खाते तयार करा',
    passwordLabel: 'पासवर्ड',
    switchToRegister: 'नवीन आहात? खाते तयार करा',
    switchToLogin: 'आधीच खाते आहे? लॉगिन करा',
    logoutBtn: 'लॉगआउट',
    loggedOutToast: 'तुम्ही यशस्वीरित्या लॉगआउट झाला आहात.',
    loggedInToast: 'लॉगिन यशस्वी झाले.',
    helplineNote: 'मदतीसाठी मोफत किसान कॉल सेंटर: १८००-१८०-१५५१',
  },
  hi: {
    title: 'प्रोफाइल और सेटिंग्स',
    subtitle: 'अपनी जानकारी, भाषा और खाता यहां से संभालें।',
    userSection: 'किसान जानकारी',
    guestBadge: 'अतिथि मोड',
    signedInBadge: 'साइन इन',
    nameLabel: 'किसान का नाम',
    namePlaceholder: 'अपना नाम लिखें',
    emailLabel: 'ईमेल',
    districtLabel: 'ज़िला (मौसम के लिए)',
    saveDetails: 'जानकारी सहेजें',
    savedToast: 'जानकारी सहेजी गई।',
    languageSection: 'ऐप की भाषा',
    languageDesc: 'टेक्स्ट और आवाज़ के लिए अपनी पसंदीदा भाषा चुनें।',
    voiceRateLabel: 'आवाज़ की गति',
    slow: 'धीमी',
    normal: 'सामान्य',
    fast: 'तेज़',
    accountTitle: 'खाता साइन इन',
    accountDesc: 'अपनी जांच रिपोर्ट खाते में सहेजने के लिए साइन इन करें।',
    signInBtn: 'साइन इन करें',
    registerBtn: 'नया खाता बनाएं',
    passwordLabel: 'पासवर्ड',
    switchToRegister: 'नए हैं? खाता बनाएं',
    switchToLogin: 'पहले से खाता है? साइन इन करें',
    logoutBtn: 'लॉगआउट',
    loggedOutToast: 'आप लॉगआउट हो गए हैं।',
    loggedInToast: 'साइन इन सफल रहा।',
    helplineNote: 'सहायता के लिए टोल-फ्री किसान कॉल सेंटर: 1800-180-1551',
  },
}

export default function SettingsPage() {
  const { language, setLanguage } = useLanguage()
  const { user, isAuthenticated, login, register, logout } = useAuth()
  const copy = COPY[language] || COPY.en

  const initialProfile = getLocalFarmProfile()
  const [farmerName, setFarmerName] = useState(initialProfile.farmerName || '')
  const [district, setDistrict] = useState(initialProfile.district || 'Pune')
  const [speechRate, setSpeechRate] = useState(
    () => localStorage.getItem('shetimitra-speech-rate') || 'normal'
  )

  const [authMode, setAuthMode] = useState('login')
  const [authName, setAuthName] = useState('')
  const [authEmail, setAuthEmail] = useState('')
  const [authPassword, setAuthPassword] = useState('')
  const [authBusy, setAuthBusy] = useState(false)
  const [authError, setAuthError] = useState('')
  const [toast, setToast] = useState('')

  const showToast = (msg) => {
    setToast(msg)
    setTimeout(() => setToast(''), 2500)
  }

  const handleSaveProfile = (e) => {
    e.preventDefault()
    saveLocalFarmProfile({
      ...initialProfile,
      farmerName: farmerName.trim(),
      district,
    })
    localStorage.setItem('shetimitra-speech-rate', speechRate)
    showToast(copy.savedToast)
  }

  const handleLanguagePick = (nextLang) => {
    setLanguage(nextLang)
    showToast(copy.savedToast)
  }

  const handleAuthSubmit = async (e) => {
    e.preventDefault()
    setAuthError('')
    setAuthBusy(true)
    try {
      if (authMode === 'login') {
        await login({ email: authEmail.trim(), password: authPassword })
      } else {
        await register({
          name: authName.trim(),
          email: authEmail.trim(),
          password: authPassword,
          preferredLanguage: language,
        })
      }
      setAuthPassword('')
      showToast(copy.loggedInToast)
    } catch (err) {
      setAuthError(err.message || 'Authentication failed.')
    } finally {
      setAuthBusy(false)
    }
  }

  const handleLogout = async () => {
    await logout()
    showToast(copy.loggedOutToast)
  }

  return (
    <div className="sm-page">
      <header className="sm-page-header">
        <h1 className="sm-page-title">{copy.title}</h1>
        <p className="sm-page-subtitle">{copy.subtitle}</p>
      </header>

      {/* 1. Basic User Information */}
      <section className="sm-card" aria-label={copy.userSection}>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#EEF5EF] text-[#246B3C]">
              <Icon name="user" size={22} />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#26352B]">
                {isAuthenticated ? user?.name : farmerName || copy.userSection}
              </h2>
              {isAuthenticated && user?.email && (
                <p className="text-xs text-[#56695D]">{user.email}</p>
              )}
            </div>
          </div>

          <span className={`sm-badge ${isAuthenticated ? 'sm-badge-green' : 'sm-badge-mock'}`}>
            {isAuthenticated ? copy.signedInBadge : copy.guestBadge}
          </span>
        </div>

        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {!isAuthenticated && (
              <div>
                <label
                  htmlFor="farmerNameInput"
                  className="mb-1.5 block text-sm font-semibold text-[#26352B]"
                >
                  {copy.nameLabel}
                </label>
                <input
                  id="farmerNameInput"
                  type="text"
                  value={farmerName}
                  onChange={(e) => setFarmerName(e.target.value)}
                  placeholder={copy.namePlaceholder}
                  className="w-full rounded-xl border border-[#DCE6DE] bg-[#F8FBF8] px-3.5 py-2.5 text-sm text-[#26352B] outline-none focus:border-[#246B3C]"
                />
              </div>
            )}

            <div>
              <label
                htmlFor="districtSelect"
                className="mb-1.5 block text-sm font-semibold text-[#26352B]"
              >
                {copy.districtLabel}
              </label>
              <select
                id="districtSelect"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="w-full rounded-xl border border-[#DCE6DE] bg-[#F8FBF8] px-3.5 py-2.5 text-sm text-[#26352B] outline-none focus:border-[#246B3C]"
              >
                {DISTRICTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="speechRateSelect"
                className="mb-1.5 block text-sm font-semibold text-[#26352B]"
              >
                {copy.voiceRateLabel}
              </label>
              <select
                id="speechRateSelect"
                value={speechRate}
                onChange={(e) => setSpeechRate(e.target.value)}
                className="w-full rounded-xl border border-[#DCE6DE] bg-[#F8FBF8] px-3.5 py-2.5 text-sm text-[#26352B] outline-none focus:border-[#246B3C]"
              >
                <option value="slow">{copy.slow}</option>
                <option value="normal">{copy.normal}</option>
                <option value="fast">{copy.fast}</option>
              </select>
            </div>
          </div>

          <button type="submit" className="sm-btn-primary">
            <Icon name="check" size={18} />
            <span>{copy.saveDetails}</span>
          </button>
        </form>
      </section>

      {/* 2. Language Settings */}
      <section className="sm-card" aria-label={copy.languageSection}>
        <h2 className="text-base font-bold text-[#26352B]">{copy.languageSection}</h2>
        <p className="mt-1 text-sm text-[#56695D]">{copy.languageDesc}</p>

        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          {[
            { code: 'mr', label: 'मराठी', sub: 'Marathi' },
            { code: 'hi', label: 'हिन्दी', sub: 'Hindi' },
            { code: 'en', label: 'English', sub: 'English' },
          ].map((item) => {
            const active = language === item.code
            return (
              <button
                key={item.code}
                type="button"
                onClick={() => handleLanguagePick(item.code)}
                className={`flex min-h-[54px] items-center justify-between rounded-xl border px-4 py-3 text-left transition ${
                  active
                    ? 'border-[#246B3C] bg-[#EEF5EF] text-[#246B3C]'
                    : 'border-[#DCE6DE] bg-white text-[#26352B] hover:border-[#246B3C]'
                }`}
              >
                <div>
                  <strong className="block text-base">{item.label}</strong>
                  <span className="text-xs text-[#56695D]">{item.sub}</span>
                </div>
                {active && <Icon name="check" size={18} />}
              </button>
            )
          })}
        </div>
      </section>

      {/* 3. Account & Logout */}
      <section className="sm-card" aria-label={copy.accountTitle}>
        {isAuthenticated ? (
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-bold text-[#26352B]">{user?.name}</h2>
              <p className="text-sm text-[#56695D]">{user?.email}</p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-[#F3C8C4] bg-[#FDF2F1] px-5 py-2.5 text-sm font-bold text-[#9C2F26] transition hover:bg-[#FBE4E2]"
            >
              <Icon name="logout" size={18} />
              <span>{copy.logoutBtn}</span>
            </button>
          </div>
        ) : (
          <div>
            <h2 className="text-base font-bold text-[#26352B]">{copy.accountTitle}</h2>
            <p className="mt-1 text-sm text-[#56695D]">{copy.accountDesc}</p>

            <form onSubmit={handleAuthSubmit} className="mt-4 space-y-3">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {authMode === 'register' && (
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-semibold text-[#26352B]">
                      {copy.nameLabel}
                    </label>
                    <input
                      type="text"
                      required
                      value={authName}
                      onChange={(e) => setAuthName(e.target.value)}
                      className="w-full rounded-xl border border-[#DCE6DE] bg-[#F8FBF8] px-3.5 py-2.5 text-sm text-[#26352B] outline-none focus:border-[#246B3C]"
                    />
                  </div>
                )}

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#26352B]">
                    {copy.emailLabel}
                  </label>
                  <input
                    type="email"
                    required
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    className="w-full rounded-xl border border-[#DCE6DE] bg-[#F8FBF8] px-3.5 py-2.5 text-sm text-[#26352B] outline-none focus:border-[#246B3C]"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#26352B]">
                    {copy.passwordLabel}
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={authPassword}
                    onChange={(e) => setAuthPassword(e.target.value)}
                    className="w-full rounded-xl border border-[#DCE6DE] bg-[#F8FBF8] px-3.5 py-2.5 text-sm text-[#26352B] outline-none focus:border-[#246B3C]"
                  />
                </div>
              </div>

              {authError && (
                <p role="alert" className="text-sm font-medium text-[#9C2F26]">
                  {authError}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button type="submit" disabled={authBusy} className="sm-btn-primary">
                  <span>{authMode === 'login' ? copy.signInBtn : copy.registerBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthError('')
                    setAuthMode((m) => (m === 'login' ? 'register' : 'login'))
                  }}
                  className="text-sm font-semibold text-[#246B3C] hover:underline"
                >
                  {authMode === 'login' ? copy.switchToRegister : copy.switchToLogin}
                </button>
              </div>
            </form>
          </div>
        )}
      </section>

      <p className="text-center text-xs text-[#56695D]">{copy.helplineNote}</p>

      {toast && (
        <div className="sm-toast" role="status">
          <Icon name="check" size={16} />
          <span>{toast}</span>
        </div>
      )}
    </div>
  )
}
