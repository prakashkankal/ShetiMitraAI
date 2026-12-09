import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Icon } from '../components/Icons.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { useLanguage } from '../i18n.jsx'
import './AuthPage.css'

const COPY = {
  en: {
    brand: 'ShetiMitra AI',
    visualEyebrow: 'Farming, made simpler',
    visualTitle: 'A healthier harvest starts with the right guidance.',
    visualBody: 'Understand your crops, get timely advice, and grow with confidence.',
    loginTitle: 'Welcome back',
    loginSubtitle: 'Sign in to continue to your farmer account.',
    registerTitle: 'Create your account',
    registerSubtitle: 'Verify your contact to keep your account secure.',
    name: 'Farmer name',
    contact: 'Email or mobile number',
    password: 'Password',
    confirmPassword: 'Confirm password',
    district: 'District / location',
    farmSize: 'Farm size (acres)',
    login: 'Sign in',
    register: 'Create account',
    noAccount: "Don't have an account?",
    haveAccount: 'Already have an account?',
    createLink: 'Create one',
    signInLink: 'Sign in',
    guest: 'Continue as guest',
    language: 'Language',
    verificationTitle: 'Check your messages',
    verificationSubtitle: 'Enter the 6-digit code sent to',
    verify: 'Verify and create account',
    resend: 'Resend code',
    resendIn: 'Resend in',
    back: 'Back',
    successTitle: 'Your account is ready!',
    successSubtitle: 'Your contact has been verified. Taking you to ShetiMitra AI…',
    continue: 'Continue to ShetiMitra AI',
    passwordMismatch: 'Passwords do not match.',
    otpInvalid: 'Enter the 6-digit verification code.',
    loginFailed: 'Sign in could not be completed. Please try again.',
    registerFailed: 'Account registration could not be started. Please try again.',
    verifyFailed: 'The code could not be verified. Please check it and try again.',
    resendFailed: 'A new code could not be sent. Please try again later.',
    accountCreated: 'Account created',
    privacyNote: 'Your details are protected and used only to support your farming journey.',
    passwordHint: 'At least 8 characters',
    invalidCredentials: 'Check your email/mobile number and password.',
    contactInvalid: 'Enter a valid email address or mobile number.',
    deliveryUnavailable: 'Email or SMS verification is not configured on this server yet.',
    deliveryFailed: 'The verification code could not be delivered. Please try again later.',
    contactExists: 'An account already uses this contact.',
    otpExpired: 'This code has expired. Start the registration again.',
    otpIncorrect: 'The verification code is incorrect.',
    otpLocked: 'Too many incorrect codes. Start the verification again.',
    codeLabel: '6-digit code',
    noCode: "Didn't receive the code?",
    showPassword: 'Show',
    hidePassword: 'Hide',
  },
  hi: {
    brand: 'शेतिमित्र AI',
    visualEyebrow: 'खेती अब आसान',
    visualTitle: 'सही सलाह से शुरू होती है बेहतर फसल।',
    visualBody: 'फसलों को समझें, समय पर सलाह पाएं और आत्मविश्वास से खेती करें।',
    loginTitle: 'वापस स्वागत है',
    loginSubtitle: 'अपने किसान खाते में जारी रखने के लिए साइन इन करें।',
    registerTitle: 'अपना खाता बनाएं',
    registerSubtitle: 'खाते की सुरक्षा के लिए अपने संपर्क की पुष्टि करें।',
    name: 'किसान का नाम',
    contact: 'ईमेल या मोबाइल नंबर',
    password: 'पासवर्ड',
    confirmPassword: 'पासवर्ड की पुष्टि करें',
    district: 'ज़िला / स्थान',
    farmSize: 'खेत का आकार (एकड़)',
    login: 'साइन इन',
    register: 'खाता बनाएं',
    noAccount: 'खाता नहीं है?',
    haveAccount: 'पहले से खाता है?',
    createLink: 'खाता बनाएं',
    signInLink: 'साइन इन',
    guest: 'अतिथि के रूप में जारी रखें',
    language: 'भाषा',
    verificationTitle: 'अपने संदेश देखें',
    verificationSubtitle: 'इस नंबर या ईमेल पर भेजा गया 6-अंकों का कोड दर्ज करें:',
    verify: 'पुष्टि करें और खाता बनाएं',
    resend: 'कोड फिर भेजें',
    resendIn: 'फिर भेजें',
    back: 'वापस',
    successTitle: 'आपका खाता तैयार है!',
    successSubtitle: 'संपर्क की पुष्टि हो गई है। ShetiMitra AI खुल रहा है…',
    continue: 'ShetiMitra AI पर जाएं',
    passwordMismatch: 'पासवर्ड मेल नहीं खाते।',
    otpInvalid: '6-अंकों का सत्यापन कोड दर्ज करें।',
    loginFailed: 'साइन इन नहीं हो सका। फिर कोशिश करें।',
    registerFailed: 'खाता पंजीकरण शुरू नहीं हो सका। फिर कोशिश करें।',
    verifyFailed: 'कोड की पुष्टि नहीं हो सकी। जांचकर फिर कोशिश करें।',
    resendFailed: 'नया कोड नहीं भेजा जा सका। बाद में फिर कोशिश करें।',
    accountCreated: 'खाता बन गया',
    privacyNote: 'आपकी जानकारी सुरक्षित है और केवल खेती में सहायता के लिए उपयोग की जाती है।',
    passwordHint: 'कम से कम 8 अक्षर',
    invalidCredentials: 'ईमेल/मोबाइल नंबर और पासवर्ड जांचें।',
    contactInvalid: 'सही ईमेल पता या मोबाइल नंबर दर्ज करें।',
    deliveryUnavailable: 'इस सर्वर पर ईमेल या SMS सत्यापन अभी सेट नहीं है।',
    deliveryFailed: 'सत्यापन कोड नहीं भेजा जा सका। बाद में फिर कोशिश करें।',
    contactExists: 'इस संपर्क से पहले से खाता जुड़ा है।',
    otpExpired: 'यह कोड समाप्त हो गया है। पंजीकरण फिर से शुरू करें।',
    otpIncorrect: 'सत्यापन कोड गलत है।',
    otpLocked: 'बहुत बार गलत कोड डाला गया। फिर से सत्यापन शुरू करें।',
    codeLabel: '6-अंकों का कोड',
    noCode: 'कोड नहीं मिला?',
    showPassword: 'दिखाएं',
    hidePassword: 'छिपाएं',
  },
  mr: {
    brand: 'शेतीमित्र AI',
    visualEyebrow: 'शेती अधिक सोपी',
    visualTitle: 'योग्य मार्गदर्शनातून निरोगी पीक घडते.',
    visualBody: 'पिके समजून घ्या, वेळेवर सल्ला मिळवा आणि आत्मविश्वासाने शेती करा.',
    loginTitle: 'पुन्हा स्वागत आहे',
    loginSubtitle: 'शेतकरी खात्यात पुढे जाण्यासाठी साइन इन करा.',
    registerTitle: 'तुमचे खाते तयार करा',
    registerSubtitle: 'खाते सुरक्षित ठेवण्यासाठी संपर्काची पडताळणी करा.',
    name: 'शेतकऱ्याचे नाव',
    contact: 'ईमेल किंवा मोबाइल क्रमांक',
    password: 'पासवर्ड',
    confirmPassword: 'पासवर्डची पुष्टी करा',
    district: 'जिल्हा / ठिकाण',
    farmSize: 'शेतीचे क्षेत्र (एकर)',
    login: 'साइन इन',
    register: 'खाते तयार करा',
    noAccount: 'खाते नाही?',
    haveAccount: 'आधीच खाते आहे?',
    createLink: 'खाते तयार करा',
    signInLink: 'साइन इन',
    guest: 'अतिथी म्हणून पुढे जा',
    language: 'भाषा',
    verificationTitle: 'तुमचे संदेश तपासा',
    verificationSubtitle: 'या ईमेल किंवा क्रमांकावर पाठवलेला 6 अंकी कोड टाका:',
    verify: 'पडताळणी करून खाते तयार करा',
    resend: 'कोड पुन्हा पाठवा',
    resendIn: 'पुन्हा पाठवा',
    back: 'मागे',
    successTitle: 'तुमचे खाते तयार झाले!',
    successSubtitle: 'संपर्काची पडताळणी झाली. ShetiMitra AI उघडत आहे…',
    continue: 'ShetiMitra AI वर जा',
    passwordMismatch: 'पासवर्ड जुळत नाहीत.',
    otpInvalid: '6 अंकी पडताळणी कोड टाका.',
    loginFailed: 'साइन इन करता आले नाही. पुन्हा प्रयत्न करा.',
    registerFailed: 'खाते नोंदणी सुरू करता आली नाही. पुन्हा प्रयत्न करा.',
    verifyFailed: 'कोड पडताळता आला नाही. तपासून पुन्हा प्रयत्न करा.',
    resendFailed: 'नवीन कोड पाठवता आला नाही. नंतर पुन्हा प्रयत्न करा.',
    accountCreated: 'खाते तयार झाले',
    privacyNote: 'तुमची माहिती सुरक्षित असून शेतीसाठी मदत करण्यापुरतीच वापरली जाते.',
    passwordHint: 'किमान 8 अक्षरे',
    invalidCredentials: 'ईमेल/मोबाइल क्रमांक आणि पासवर्ड तपासा.',
    contactInvalid: 'योग्य ईमेल किंवा मोबाइल क्रमांक टाका.',
    deliveryUnavailable: 'या सर्व्हरवर ईमेल किंवा SMS पडताळणी अजून सेट केलेली नाही.',
    deliveryFailed: 'पडताळणी कोड पाठवता आला नाही. नंतर पुन्हा प्रयत्न करा.',
    contactExists: 'या संपर्कासाठी खाते आधीच आहे.',
    otpExpired: 'हा कोड कालबाह्य झाला आहे. नोंदणी पुन्हा सुरू करा.',
    otpIncorrect: 'पडताळणी कोड चुकीचा आहे.',
    otpLocked: 'अनेक चुकीचे कोड टाकले. पडताळणी पुन्हा सुरू करा.',
    codeLabel: '6 अंकी कोड',
    noCode: 'कोड मिळाला नाही?',
    showPassword: 'दाखवा',
    hidePassword: 'लपवा',
  },
}

const DISTRICTS = [
  'Pune', 'Nashik', 'Kolhapur', 'Solapur', 'Ahmednagar',
  'Satara', 'Sangli', 'Jalgaon', 'Nagpur', 'Nanded',
]

function getErrorMessage(error, fallback, copy) {
  const localizedMessages = {
    INVALID_CREDENTIALS: copy.invalidCredentials,
    OTP_DELIVERY_UNAVAILABLE: copy.deliveryUnavailable,
    OTP_DELIVERY_FAILED: copy.deliveryFailed,
    CONTACT_EXISTS: copy.contactExists,
    OTP_EXPIRED: copy.otpExpired,
    INVALID_OTP: copy.otpIncorrect,
    OTP_ATTEMPTS_EXHAUSTED: copy.otpLocked,
  }
  if (localizedMessages[error?.code]) return localizedMessages[error.code]
  return error?.message || fallback
}

function isEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
}

export default function AuthPage() {
  const navigate = useNavigate()
  const { language, setLanguage } = useLanguage()
  const {
    user,
    loading: authLoading,
    isAuthenticated,
    login,
    register,
    verifyRegistration,
    resendRegistrationCode,
  } = useAuth()
  const copy = COPY[language] || COPY.en
  const [stage, setStage] = useState('login')
  const [busy, setBusy] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loginForm, setLoginForm] = useState({ identifier: '', password: '' })
  const [registerForm, setRegisterForm] = useState({
    name: '',
    contact: '',
    password: '',
    confirmPassword: '',
    district: 'Pune',
    farmSize: '',
  })
  const [challenge, setChallenge] = useState(null)
  const [otp, setOtp] = useState('')
  const [resendSeconds, setResendSeconds] = useState(60)
  const successTimerRef = useRef(null)

  useEffect(() => {
    if (!authLoading && isAuthenticated && stage !== 'success') {
      navigate('/', { replace: true })
    }
  }, [authLoading, isAuthenticated, navigate, stage])

  useEffect(() => {
    if (stage !== 'verify' || resendSeconds <= 0) return undefined
    const timer = window.setTimeout(() => setResendSeconds((current) => current - 1), 1000)
    return () => window.clearTimeout(timer)
  }, [resendSeconds, stage])

  useEffect(() => () => {
    if (successTimerRef.current !== null) window.clearTimeout(successTimerRef.current)
  }, [])

  const changeStage = (nextStage) => {
    setError('')
    setStage(nextStage)
  }

  const handleLogin = async (event) => {
    event.preventDefault()
    setError('')
    setBusy(true)
    try {
      const signedInUser = await login({
        identifier: loginForm.identifier.trim(),
        password: loginForm.password,
      })
      if (!signedInUser) throw new Error(copy.loginFailed)
      navigate('/', { replace: true })
    } catch (loginError) {
      setError(getErrorMessage(loginError, copy.loginFailed, copy))
    } finally {
      setBusy(false)
    }
  }

  const handleStartRegistration = async (event) => {
    event.preventDefault()
    setError('')
    if (registerForm.password !== registerForm.confirmPassword) {
      setError(copy.passwordMismatch)
      return
    }

    const contact = registerForm.contact.trim()
    const contactPayload = isEmail(contact) ? { email: contact } : { mobile: contact }
    const digits = contact.replace(/\D/g, '')
    const validMobile =
      /^[+\d\s()-]+$/.test(contact) &&
      digits.length >= 7 &&
      digits.length <= 15 &&
      (contact.startsWith('+') || digits.length === 10)
    if (!isEmail(contact) && !validMobile) {
      setError(copy.contactInvalid)
      return
    }
    setBusy(true)
    try {
      const pending = await register({
        name: registerForm.name.trim(),
        ...contactPayload,
        password: registerForm.password,
        preferredLanguage: language,
        district: registerForm.district,
        ...(registerForm.farmSize === '' ? {} : { farmSize: Number(registerForm.farmSize) }),
      })
      if (!pending?.challengeId) throw new Error(copy.registerFailed)
      setChallenge(pending)
      setOtp('')
      setResendSeconds(pending.resendAfterSeconds || 60)
      changeStage('verify')
    } catch (registrationError) {
      setError(getErrorMessage(registrationError, copy.registerFailed, copy))
    } finally {
      setBusy(false)
    }
  }

  const handleVerify = async (event) => {
    event.preventDefault()
    setError('')
    if (!/^\d{6}$/.test(otp)) {
      setError(copy.otpInvalid)
      return
    }
    setBusy(true)
    try {
      const verifiedUser = await verifyRegistration({ challengeId: challenge.challengeId, code: otp })
      if (!verifiedUser) throw new Error(copy.verifyFailed)
      changeStage('success')
      successTimerRef.current = window.setTimeout(() => navigate('/', { replace: true }), 2500)
    } catch (verificationError) {
      setError(getErrorMessage(verificationError, copy.verifyFailed, copy))
    } finally {
      setBusy(false)
    }
  }

  const handleResend = async () => {
    if (resendSeconds > 0 || busy || !challenge) return
    setError('')
    setBusy(true)
    try {
      const result = await resendRegistrationCode(challenge.challengeId)
      setChallenge((current) => ({ ...current, ...result }))
      setResendSeconds(result?.resendAfterSeconds || 60)
    } catch (resendError) {
      setError(getErrorMessage(resendError, copy.resendFailed, copy))
    } finally {
      setBusy(false)
    }
  }

  const handleLanguageChange = (event) => setLanguage(event.target.value)

  return (
    <main className="auth-screen">
      <div className={`auth-shell${stage === 'verify' || stage === 'success' ? ' is-verifying' : ''}`}>
        <section className="auth-visual" aria-label={copy.brand}>
          <div className="auth-visual-brand">
            <span className="auth-brand-mark"><Icon name="leaf" size={23} /></span>
            <span>{copy.brand}</span>
          </div>
          <div className="auth-visual-copy">
            <span className="auth-visual-eyebrow"><Icon name="sprout" size={16} />{copy.visualEyebrow}</span>
            <h1>{copy.visualTitle}</h1>
            <p>{copy.visualBody}</p>
            <div className="auth-visual-points">
              <span><Icon name="check" size={15} />{language === 'mr' ? 'तुमच्या भाषेत मार्गदर्शन' : language === 'hi' ? 'आपकी भाषा में मार्गदर्शन' : 'Guidance in your language'}</span>
              <span><Icon name="check" size={15} />{language === 'mr' ? 'पीक आरोग्याची माहिती' : language === 'hi' ? 'फसल स्वास्थ्य जानकारी' : 'Crop health insights'}</span>
            </div>
          </div>
          <p className="auth-visual-footer">{copy.privacyNote}</p>
        </section>

        <section className="auth-panel">
          <header className="auth-panel-header">
            <Link to="/" className="auth-mobile-brand">
              <span className="auth-brand-mark"><Icon name="leaf" size={20} /></span>
              {copy.brand}
            </Link>
            <label className="auth-language-picker">
              <Icon name="globe" size={15} />
              <span className="sr-only">{copy.language}</span>
              <select value={language} onChange={handleLanguageChange} aria-label={copy.language}>
                <option value="en">English</option>
                <option value="hi">हिन्दी</option>
                <option value="mr">मराठी</option>
              </select>
            </label>
          </header>

          <div className="auth-content" key={stage}>
            {stage === 'login' && (
              <>
                <div className="auth-heading">
                  <span className="auth-heading-icon"><Icon name="user" size={20} /></span>
                  <p className="auth-kicker">{copy.brand}</p>
                  <h2>{copy.loginTitle}</h2>
                  <p>{copy.loginSubtitle}</p>
                </div>
                <form className="auth-form" onSubmit={handleLogin}>
                  <label className="auth-field">
                    <span>{copy.contact}</span>
                    <input
                      type="text"
                      autoComplete="username"
                      value={loginForm.identifier}
                      onChange={(event) => setLoginForm((current) => ({ ...current, identifier: event.target.value }))}
                      placeholder="name@example.com / 9876543210"
                      required
                    />
                  </label>
                  <label className="auth-field">
                    <span>{copy.password}</span>
                    <span className="auth-password-wrap">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="current-password"
                        value={loginForm.password}
                        onChange={(event) => setLoginForm((current) => ({ ...current, password: event.target.value }))}
                        required
                      />
                      <button type="button" className="auth-show-password" onClick={() => setShowPassword((visible) => !visible)}>
                        {showPassword ? copy.hidePassword : copy.showPassword}
                      </button>
                    </span>
                  </label>
                  {error && <p className="auth-error" role="alert">{error}</p>}
                  <button className="auth-submit" type="submit" disabled={busy}>
                    {busy ? <span className="auth-spinner" aria-hidden="true" /> : <Icon name="arrow" size={17} />}
                    {copy.login}
                  </button>
                </form>
                <div className="auth-switch">
                  <span>{copy.noAccount}</span>
                  <button type="button" onClick={() => changeStage('register')}>{copy.createLink}</button>
                </div>
              </>
            )}

            {stage === 'register' && (
              <>
                <div className="auth-heading">
                  <span className="auth-heading-icon"><Icon name="sprout" size={20} /></span>
                  <p className="auth-kicker">{copy.brand}</p>
                  <h2>{copy.registerTitle}</h2>
                  <p>{copy.registerSubtitle}</p>
                </div>
                <form className="auth-form auth-register-form" onSubmit={handleStartRegistration}>
                  <label className="auth-field">
                    <span>{copy.name}</span>
                    <input
                      type="text"
                      autoComplete="name"
                      minLength={2}
                      maxLength={100}
                      value={registerForm.name}
                      onChange={(event) => setRegisterForm((current) => ({ ...current, name: event.target.value }))}
                      required
                    />
                  </label>
                  <label className="auth-field">
                    <span>{copy.contact}</span>
                    <input
                      type="text"
                      autoComplete="email"
                      value={registerForm.contact}
                      onChange={(event) => setRegisterForm((current) => ({ ...current, contact: event.target.value }))}
                      placeholder="name@example.com / 9876543210"
                      required
                    />
                  </label>
                  <div className="auth-fields-row">
                    <label className="auth-field">
                      <span>{copy.district}</span>
                      <select
                        value={registerForm.district}
                        onChange={(event) => setRegisterForm((current) => ({ ...current, district: event.target.value }))}
                      >
                        {DISTRICTS.map((district) => <option key={district} value={district}>{district}</option>)}
                      </select>
                    </label>
                    <label className="auth-field">
                      <span>{copy.farmSize}</span>
                      <input
                        type="number"
                        min="0"
                        step="0.1"
                        inputMode="decimal"
                        value={registerForm.farmSize}
                        onChange={(event) => setRegisterForm((current) => ({ ...current, farmSize: event.target.value }))}
                      />
                    </label>
                  </div>
                  <label className="auth-field">
                    <span>{copy.password}</span>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      minLength={8}
                      maxLength={128}
                      value={registerForm.password}
                      onChange={(event) => setRegisterForm((current) => ({ ...current, password: event.target.value }))}
                      required
                    />
                    <small>{copy.passwordHint}</small>
                  </label>
                  <label className="auth-field">
                    <span>{copy.confirmPassword}</span>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      minLength={8}
                      maxLength={128}
                      value={registerForm.confirmPassword}
                      onChange={(event) => setRegisterForm((current) => ({ ...current, confirmPassword: event.target.value }))}
                      required
                    />
                  </label>
                  {error && <p className="auth-error" role="alert">{error}</p>}
                  <button className="auth-submit" type="submit" disabled={busy}>
                    {busy ? <span className="auth-spinner" aria-hidden="true" /> : <Icon name="arrow" size={17} />}
                    {copy.register}
                  </button>
                </form>
                <div className="auth-switch">
                  <span>{copy.haveAccount}</span>
                  <button type="button" onClick={() => changeStage('login')}>{copy.signInLink}</button>
                </div>
              </>
            )}

            {stage === 'verify' && (
              <>
                <div className="auth-heading">
                  <span className="auth-heading-icon"><Icon name="shieldCheck" size={20} /></span>
                  <p className="auth-kicker">{copy.brand}</p>
                  <h2>{copy.verificationTitle}</h2>
                  <p>{copy.verificationSubtitle}<strong className="auth-destination">{challenge?.destination}</strong></p>
                </div>
                <form className="auth-form auth-verify-form" onSubmit={handleVerify}>
                  <label className="auth-field">
                    <span>{copy.codeLabel}</span>
                    <input
                      className="auth-otp-input"
                      type="text"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      pattern="[0-9]{6}"
                      maxLength={6}
                      value={otp}
                      onChange={(event) => setOtp(event.target.value.replace(/\D/g, '').slice(0, 6))}
                      aria-label="6-digit verification code"
                      required
                    />
                  </label>
                  {error && <p className="auth-error" role="alert">{error}</p>}
                  <button className="auth-submit" type="submit" disabled={busy}>
                    {busy ? <span className="auth-spinner" aria-hidden="true" /> : <Icon name="check" size={17} />}
                    {copy.verify}
                  </button>
                </form>
                <div className="auth-resend-row">
                  <span>{resendSeconds > 0 ? `${copy.resendIn} ${resendSeconds}s` : copy.noCode}</span>
                  <button type="button" onClick={handleResend} disabled={busy || resendSeconds > 0}>
                    {copy.resend}
                  </button>
                </div>
                <button type="button" className="auth-back-button" onClick={() => changeStage('register')}>
                  <Icon name="chevronRight" size={16} className="auth-back-arrow" />{copy.back}
                </button>
              </>
            )}

            {stage === 'success' && (
              <div className="auth-success-state" role="status">
                <span className="auth-success-icon"><Icon name="check" size={29} /></span>
                <p className="auth-kicker">{copy.accountCreated}</p>
                <h2>{copy.successTitle}</h2>
                <p>{user?.name ? `${user.name}, ` : ''}{copy.successSubtitle}</p>
                <button type="button" className="auth-submit" onClick={() => navigate('/', { replace: true })}>
                  <Icon name="arrow" size={17} />{copy.continue}
                </button>
              </div>
            )}

            {stage !== 'success' && (
              <Link to="/" className="auth-guest-link">{copy.guest}</Link>
            )}
          </div>
        </section>
      </div>
    </main>
  )
}
