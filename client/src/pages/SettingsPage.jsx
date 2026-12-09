import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Icon } from '../components/Icons.jsx'
import { useLanguage } from '../i18n.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { getLocalFarmProfile, saveLocalFarmProfile } from '../services/authService.js'
import './SettingsPage.css'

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

const LANGUAGES = [
  { code: 'en', native: 'English', english: 'English' },
  { code: 'hi', native: 'हिन्दी', english: 'Hindi' },
  { code: 'mr', native: 'मराठी', english: 'Marathi' },
]

const COPY = {
  en: {
    title: 'Profile & Settings',
    subtitle: 'Your farmer details and preferences, together in one place.',
    profile: 'Farmer profile',
    profileIntro: 'Your farm details and account information.',
    editProfile: 'Edit profile',
    registered: 'Registered',
    guest: 'Guest',
    checking: 'Checking account',
    farmerName: 'Farmer name',
    namePlaceholder: 'Add your name',
    contact: 'Email or mobile',
    contactPlaceholder: 'Add an email or mobile number',
    location: 'District',
    farmSize: 'Farm size',
    joined: 'Joined',
    notAdded: 'Not added',
    notAvailable: 'Not available',
    acres: 'acres',
    localProfile: 'Device-only profile',
    profileSaved: 'Profile details saved on this device.',
    saveFailed: 'Could not save your profile on this device. Please try again.',
    photoTooLarge: 'Choose a photo smaller than 900 KB.',
    photoInvalid: 'Choose an image file to use as your profile photo.',
    nameRequired: 'Enter your name to save profile details.',
    contactInvalid: 'Enter a valid email address or mobile number.',
    photo: 'Profile photo',
    changePhoto: 'Change photo',
    removePhoto: 'Remove photo',
    photoHint: 'Photo is stored on this device only.',
    language: 'Language preferences',
    languageDescription: 'Choose the language used across ShetiMitra AI.',
    languageUpdated: 'App language updated.',
    voiceSpeed: 'Voice guidance speed',
    slow: 'Slow',
    normal: 'Normal',
    fast: 'Fast',
    voiceSaved: 'Voice speed preference saved.',
    account: 'Account settings',
    accountDescription: 'Manage your registered contact and account session.',
    accountContact: 'Registered contact',
    accountName: 'Account name',
    editContact: 'Edit contact details',
    contactTitle: 'Contact details',
    contactUnavailable: 'Use Edit Contact Details and verify a code sent to your new contact.',
    newContact: 'New email or mobile number',
    verificationCode: '6-digit verification code',
    sendCode: 'Send verification code',
    verifyAndSave: 'Verify and save contact',
    codeSentTo: 'Code sent to',
    resendCode: 'Resend code',
    resendCountdown: 'Resend in',
    contactUpdated: 'Verified contact details updated.',
    close: 'Close',
    guestDescription: 'Guest mode is active; profile changes stay on this device.',
    signInCreate: 'Sign in or create an account',
    localContact: 'Profile contact',
    signOut: 'Sign out',
    signOutTitle: 'Sign out of ShetiMitra AI?',
    signOutDescription: 'You can sign in again later to access your registered account.',
    cancel: 'Cancel',
    confirmSignOut: 'Sign out',
    signingOut: 'Signing out…',
    signedOut: 'You have been signed out.',
    signOutFailed: 'Sign out could not be completed. Please try again.',
    saveChanges: 'Save changes',
    district: 'District / location',
    farmSizeInput: 'Farm size (acres)',
    localOnlyNote:
      'Profile name, location, farm size, and photo are saved on this device. They do not update registered account details.',
    accountProfileNote: 'Name, district and farm size update your account. Your photo stays on this device.',
    accountProfileSaved: 'Registered farmer details updated successfully.',
    accountPhotoNotSaved: 'Account details were updated, but the photo could not be saved on this device.',
    guestEditNote: 'These details are saved on this device only.',
    avatarAlt: 'Farmer profile',
  },
  hi: {
    title: 'प्रोफ़ाइल और सेटिंग्स',
    subtitle: 'किसान की जानकारी और प्राथमिकताएं एक ही जगह पर।',
    profile: 'किसान प्रोफ़ाइल',
    profileIntro: 'आपके खेत की जानकारी और खाता विवरण।',
    editProfile: 'प्रोफ़ाइल संपादित करें',
    registered: 'पंजीकृत',
    guest: 'अतिथि',
    checking: 'खाता जांच रहे हैं',
    farmerName: 'किसान का नाम',
    namePlaceholder: 'अपना नाम जोड़ें',
    contact: 'ईमेल या मोबाइल',
    contactPlaceholder: 'ईमेल या मोबाइल नंबर जोड़ें',
    location: 'ज़िला',
    farmSize: 'खेत का आकार',
    joined: 'खाता शुरू हुआ',
    notAdded: 'नहीं जोड़ा गया',
    notAvailable: 'उपलब्ध नहीं',
    acres: 'एकड़',
    localProfile: 'केवल इस डिवाइस पर',
    profileSaved: 'प्रोफ़ाइल विवरण इस डिवाइस पर सहेजे गए।',
    saveFailed: 'इस डिवाइस पर प्रोफ़ाइल नहीं सहेजी जा सकी। फिर कोशिश करें।',
    photoTooLarge: '900 KB से छोटी फोटो चुनें।',
    photoInvalid: 'प्रोफ़ाइल फोटो के लिए छवि फ़ाइल चुनें।',
    nameRequired: 'प्रोफ़ाइल सहेजने के लिए अपना नाम लिखें।',
    contactInvalid: 'सही ईमेल पता या मोबाइल नंबर लिखें।',
    photo: 'प्रोफ़ाइल फोटो',
    changePhoto: 'फोटो बदलें',
    removePhoto: 'फोटो हटाएं',
    photoHint: 'फोटो केवल इस डिवाइस पर सहेजी जाती है।',
    language: 'भाषा प्राथमिकताएं',
    languageDescription: 'ShetiMitra AI में उपयोग की जाने वाली भाषा चुनें।',
    languageUpdated: 'ऐप की भाषा बदल गई।',
    voiceSpeed: 'आवाज़ की गति',
    slow: 'धीमी',
    normal: 'सामान्य',
    fast: 'तेज़',
    voiceSaved: 'आवाज़ की गति सहेजी गई।',
    account: 'खाता सेटिंग्स',
    accountDescription: 'पंजीकृत संपर्क और खाता सत्र प्रबंधित करें।',
    accountContact: 'पंजीकृत संपर्क',
    accountName: 'खाते का नाम',
    editContact: 'संपर्क विवरण संपादित करें',
    contactTitle: 'संपर्क विवरण',
    contactUnavailable: 'संपर्क बदलने के लिए नए संपर्क पर भेजे गए कोड की पुष्टि करें।',
    newContact: 'नया ईमेल या मोबाइल नंबर',
    verificationCode: '6-अंकों का सत्यापन कोड',
    sendCode: 'सत्यापन कोड भेजें',
    verifyAndSave: 'पुष्टि करके संपर्क सहेजें',
    codeSentTo: 'कोड भेजा गया',
    resendCode: 'कोड फिर भेजें',
    resendCountdown: 'फिर भेजें',
    contactUpdated: 'सत्यापित संपर्क विवरण अपडेट किए गए।',
    close: 'बंद करें',
    guestDescription: 'अतिथि मोड सक्रिय है; प्रोफ़ाइल बदलाव इस डिवाइस पर ही रहते हैं।',
    signInCreate: 'साइन इन करें या खाता बनाएं',
    localContact: 'प्रोफ़ाइल संपर्क',
    signOut: 'साइन आउट',
    signOutTitle: 'ShetiMitra AI से साइन आउट करें?',
    signOutDescription: 'पंजीकृत खाते का उपयोग करने के लिए बाद में फिर से साइन इन करें।',
    cancel: 'रद्द करें',
    confirmSignOut: 'साइन आउट',
    signingOut: 'साइन आउट हो रहा है…',
    signedOut: 'आप साइन आउट हो गए हैं।',
    signOutFailed: 'साइन आउट पूरा नहीं हो सका। फिर कोशिश करें।',
    saveChanges: 'बदलाव सहेजें',
    district: 'ज़िला / स्थान',
    farmSizeInput: 'खेत का आकार (एकड़)',
    localOnlyNote:
      'प्रोफ़ाइल का नाम, स्थान, खेत का आकार और फोटो केवल इस डिवाइस पर सहेजे जाते हैं। खाते का विवरण नहीं बदलता।',
    accountProfileNote: 'नाम, ज़िला और खेत का आकार खाते में अपडेट होते हैं। फोटो इस डिवाइस पर रहती है।',
    accountProfileSaved: 'पंजीकृत किसान विवरण अपडेट किए गए।',
    accountPhotoNotSaved: 'खाते का विवरण अपडेट हुआ, लेकिन फोटो इस डिवाइस पर सहेजी नहीं जा सकी।',
    guestEditNote: 'ये विवरण केवल इस डिवाइस पर सहेजे जाते हैं।',
    avatarAlt: 'किसान प्रोफ़ाइल',
  },
  mr: {
    title: 'प्रोफाइल आणि सेटिंग्ज',
    subtitle: 'शेतकरी माहिती आणि प्राधान्ये एकाच ठिकाणी.',
    profile: 'शेतकरी प्रोफाइल',
    profileIntro: 'तुमच्या शेतीची माहिती आणि खाते तपशील.',
    editProfile: 'प्रोफाइल बदला',
    registered: 'नोंदणीकृत',
    guest: 'अतिथी',
    checking: 'खाते तपासत आहे',
    farmerName: 'शेतकऱ्याचे नाव',
    namePlaceholder: 'तुमचे नाव जोडा',
    contact: 'ईमेल किंवा मोबाइल',
    contactPlaceholder: 'ईमेल किंवा मोबाइल क्रमांक जोडा',
    location: 'जिल्हा',
    farmSize: 'शेतीचे क्षेत्र',
    joined: 'खाते सुरू झाले',
    notAdded: 'जोडलेले नाही',
    notAvailable: 'उपलब्ध नाही',
    acres: 'एकर',
    localProfile: 'फक्त या डिव्हाइसवर',
    profileSaved: 'प्रोफाइल तपशील या डिव्हाइसवर जतन झाले.',
    saveFailed: 'या डिव्हाइसवर प्रोफाइल जतन झाले नाही. पुन्हा प्रयत्न करा.',
    photoTooLarge: '900 KB पेक्षा लहान फोटो निवडा.',
    photoInvalid: 'प्रोफाइल फोटोसाठी प्रतिमा फाइल निवडा.',
    nameRequired: 'प्रोफाइल जतन करण्यासाठी नाव लिहा.',
    contactInvalid: 'योग्य ईमेल किंवा मोबाइल क्रमांक लिहा.',
    photo: 'प्रोफाइल फोटो',
    changePhoto: 'फोटो बदला',
    removePhoto: 'फोटो काढा',
    photoHint: 'फोटो फक्त या डिव्हाइसवर जतन होतो.',
    language: 'भाषा प्राधान्ये',
    languageDescription: 'ShetiMitra AI साठी वापरायची भाषा निवडा.',
    languageUpdated: 'ॲपची भाषा बदलली.',
    voiceSpeed: 'आवाजाचा वेग',
    slow: 'हळू',
    normal: 'सामान्य',
    fast: 'जलद',
    voiceSaved: 'आवाजाचा वेग जतन झाला.',
    account: 'खाते सेटिंग्ज',
    accountDescription: 'नोंदणीकृत संपर्क आणि खाते सत्र व्यवस्थापित करा.',
    accountContact: 'नोंदणीकृत संपर्क',
    accountName: 'खात्यावरील नाव',
    editContact: 'संपर्क तपशील बदला',
    contactTitle: 'संपर्क तपशील',
    contactUnavailable: 'संपर्क बदलण्यासाठी नवीन संपर्कावर पाठवलेल्या कोडची पडताळणी करा.',
    newContact: 'नवीन ईमेल किंवा मोबाइल क्रमांक',
    verificationCode: '6 अंकी पडताळणी कोड',
    sendCode: 'पडताळणी कोड पाठवा',
    verifyAndSave: 'पडताळणी करून संपर्क जतन करा',
    codeSentTo: 'कोड येथे पाठवला',
    resendCode: 'कोड पुन्हा पाठवा',
    resendCountdown: 'पुन्हा पाठवा',
    contactUpdated: 'पडताळलेले संपर्क तपशील अद्ययावत झाले.',
    close: 'बंद करा',
    guestDescription: 'अतिथी मोड सुरू आहे; प्रोफाइलमधील बदल या डिव्हाइसवरच राहतात.',
    signInCreate: 'साइन इन करा किंवा खाते तयार करा',
    localContact: 'प्रोफाइल संपर्क',
    signOut: 'साइन आउट',
    signOutTitle: 'ShetiMitra AI मधून साइन आउट करायचे?',
    signOutDescription: 'नोंदणीकृत खाते वापरण्यासाठी नंतर पुन्हा साइन इन करा.',
    cancel: 'रद्द करा',
    confirmSignOut: 'साइन आउट',
    signingOut: 'साइन आउट होत आहे…',
    signedOut: 'तुम्ही साइन आउट झाला आहात.',
    signOutFailed: 'साइन आउट पूर्ण झाले नाही. पुन्हा प्रयत्न करा.',
    saveChanges: 'बदल जतन करा',
    district: 'जिल्हा / ठिकाण',
    farmSizeInput: 'शेतीचे क्षेत्र (एकर)',
    localOnlyNote:
      'प्रोफाइलचे नाव, ठिकाण, शेतीचे क्षेत्र आणि फोटो फक्त या डिव्हाइसवर जतन होतात. खाते तपशील बदलत नाहीत.',
    accountProfileNote: 'नाव, जिल्हा आणि शेतीचे क्षेत्र खात्यात अद्ययावत होते. फोटो या डिव्हाइसवर राहतो.',
    accountProfileSaved: 'नोंदणीकृत शेतकरी तपशील अद्ययावत झाले.',
    accountPhotoNotSaved: 'खात्याचे तपशील अद्ययावत झाले, पण फोटो या डिव्हाइसवर जतन झाला नाही.',
    guestEditNote: 'हे तपशील फक्त या डिव्हाइसवर जतन होतात.',
    avatarAlt: 'शेतकरी प्रोफाइल',
  },
}

function readProfile() {
  try {
    return {
      farmerName: '',
      contact: '',
      district: 'Pune',
      farmSize: '',
      avatarDataUrl: '',
      ...getLocalFarmProfile(),
    }
  } catch {
    return { farmerName: '', contact: '', district: 'Pune', farmSize: '', avatarDataUrl: '' }
  }
}

function readSpeechRate() {
  try {
    const saved = localStorage.getItem('shetimitra-speech-rate')
    return ['slow', 'normal', 'fast'].includes(saved) ? saved : 'normal'
  } catch {
    return 'normal'
  }
}

function formatJoinedDate(value, language, fallback) {
  if (!value) return fallback
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return fallback
  const locale = { en: 'en-IN', hi: 'hi-IN', mr: 'mr-IN' }[language] || 'en-IN'
  return new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', year: 'numeric' }).format(date)
}

function getInitials(name) {
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
  return initials.toUpperCase()
}

export default function SettingsPage() {
  const { language, setLanguage } = useLanguage()
  const {
    user,
    isAuthenticated,
    loading: authLoading,
    logout,
    updateProfile,
    beginContactChange,
    verifyContactChange,
    resendContactChange,
  } = useAuth()
  const copy = COPY[language] || COPY.en
  const [profile, setProfile] = useState(readProfile)
  const [speechRate, setSpeechRate] = useState(readSpeechRate)
  const [modal, setModal] = useState(null)
  const [modalClosing, setModalClosing] = useState(false)
  const [draft, setDraft] = useState(null)
  const [formError, setFormError] = useState('')
  const [toast, setToast] = useState(null)
  const [signOutBusy, setSignOutBusy] = useState(false)
  const [profileSaveBusy, setProfileSaveBusy] = useState(false)
  const [contactDraft, setContactDraft] = useState('')
  const [contactChallenge, setContactChallenge] = useState(null)
  const [contactOtp, setContactOtp] = useState('')
  const [contactBusy, setContactBusy] = useState(false)
  const [contactResendSeconds, setContactResendSeconds] = useState(60)
  const modalRef = useRef(null)
  const avatarInputRef = useRef(null)
  const modalTimerRef = useRef(null)
  const toastTimerRef = useRef(null)

  const accountContact = user?.email || user?.phone || user?.mobile || ''
  const contactValue = isAuthenticated ? accountContact : profile.contact || ''
  const farmerName = isAuthenticated
    ? user?.name || ''
    : profile.farmerName?.trim() || ''
  const displayedName = farmerName || copy.namePlaceholder
  const statusLabel = authLoading
    ? copy.checking
    : isAuthenticated
      ? copy.registered
      : copy.guest
  const joinedDate = formatJoinedDate(user?.createdAt || user?.created_at, language, copy.notAvailable)
  const displayedDistrict = isAuthenticated ? user?.district || '' : profile.district || ''
  const displayedFarmSize = isAuthenticated ? user?.farmSize : profile.farmSize
  const farmSizeLabel =
    displayedFarmSize !== '' && displayedFarmSize !== null && displayedFarmSize !== undefined
      ? `${displayedFarmSize} ${copy.acres}`
      : copy.notAdded

  const showToast = (message, type = 'success') => {
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current)
    setToast({ message, type })
    toastTimerRef.current = window.setTimeout(() => {
      toastTimerRef.current = null
      setToast(null)
    }, 3000)
  }

  const closeModal = useCallback(() => {
    if (!modal || modalTimerRef.current !== null) return
    setModalClosing(true)
    modalTimerRef.current = window.setTimeout(() => {
      modalTimerRef.current = null
      setModal(null)
      setModalClosing(false)
      setDraft(null)
      setFormError('')
    }, 180)
  }, [modal])

  useEffect(() => {
    if (!modal) return undefined
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    modalRef.current?.focus()

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') closeModal()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [modal, closeModal])

  useEffect(
    () => () => {
      if (modalTimerRef.current !== null) window.clearTimeout(modalTimerRef.current)
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current)
    },
    [],
  )

  useEffect(() => {
    if (modal !== 'contact' || !contactChallenge || contactResendSeconds <= 0) return undefined
    const timer = window.setTimeout(
      () => setContactResendSeconds((current) => current - 1),
      1000,
    )
    return () => window.clearTimeout(timer)
  }, [contactChallenge, contactResendSeconds, modal])

  const openModal = (kind) => {
    if (modalTimerRef.current !== null) {
      window.clearTimeout(modalTimerRef.current)
      modalTimerRef.current = null
    }
    setModalClosing(false)
    setFormError('')
    if (kind === 'profile') {
      setDraft({
        farmerName: isAuthenticated ? user?.name || '' : profile.farmerName || '',
        contact: isAuthenticated ? accountContact : profile.contact || '',
        district: isAuthenticated ? user?.district || 'Pune' : profile.district || 'Pune',
        farmSize: isAuthenticated ? user?.farmSize ?? '' : profile.farmSize ?? '',
        avatarDataUrl: profile.avatarDataUrl || '',
      })
    }
    if (kind === 'contact') {
      setContactDraft('')
      setContactChallenge(null)
      setContactOtp('')
      setContactResendSeconds(60)
    }
    setModal(kind)
  }

  const handleAvatarChange = (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setFormError(copy.photoInvalid)
      return
    }
    if (file.size > 900 * 1024) {
      setFormError(copy.photoTooLarge)
      return
    }

    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setDraft((current) => ({ ...current, avatarDataUrl: reader.result }))
        setFormError('')
      }
    }
    reader.onerror = () => setFormError(copy.photoInvalid)
    reader.readAsDataURL(file)
  }

  const handleSaveProfile = async (event) => {
    event.preventDefault()
    if (!draft?.farmerName.trim()) {
      setFormError(copy.nameRequired)
      return
    }

    const contact = draft.contact.trim()
    if (!isAuthenticated && contact) {
      const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact)
      const phoneDigits = contact.replace(/\D/g, '')
      const phoneValid = /^[+\d\s()-]+$/.test(contact) && phoneDigits.length >= 7 && phoneDigits.length <= 15
      if (!emailValid && !phoneValid) {
        setFormError(copy.contactInvalid)
        return
      }
    }

    const nextProfile = {
      ...profile,
      farmerName: draft.farmerName.trim(),
      district: draft.district,
      farmSize: draft.farmSize,
      avatarDataUrl: draft.avatarDataUrl,
      ...(isAuthenticated ? {} : { contact }),
    }

    setProfileSaveBusy(true)
    try {
      if (isAuthenticated) {
        await updateProfile({
          name: draft.farmerName.trim(),
          district: draft.district,
          farmSize: draft.farmSize === '' ? null : Number(draft.farmSize),
        })
      }

      saveLocalFarmProfile(nextProfile)
      const savedProfile = getLocalFarmProfile()
      const savedAsRequested =
        (savedProfile.avatarDataUrl || '') === (nextProfile.avatarDataUrl || '') &&
        (isAuthenticated ||
          ['farmerName', 'district', 'farmSize'].every(
            (key) => (savedProfile[key] || '') === (nextProfile[key] || ''),
          ))
      const contactSaved = isAuthenticated || (savedProfile.contact || '') === contact
      if (!isAuthenticated && (!savedAsRequested || !contactSaved)) {
        throw new Error(copy.saveFailed)
      }

      setProfile({
        ...nextProfile,
        avatarDataUrl: savedAsRequested ? nextProfile.avatarDataUrl : profile.avatarDataUrl,
      })
      showToast(
        isAuthenticated
          ? savedAsRequested
            ? copy.accountProfileSaved
            : copy.accountPhotoNotSaved
          : savedAsRequested
            ? copy.profileSaved
            : copy.saveFailed,
        savedAsRequested ? 'success' : 'error',
      )
      closeModal()
    } catch (error) {
      setFormError(error?.message || copy.saveFailed)
    } finally {
      setProfileSaveBusy(false)
    }
  }

  const handleStartContactChange = async (event) => {
    event.preventDefault()
    const value = contactDraft.trim()
    const email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
    const digits = value.replace(/\D/g, '')
    const phone = /^[+\d\s()-]+$/.test(value) && digits.length >= 7 && digits.length <= 15
    if ((!email && !phone) || (!email && !value.startsWith('+') && digits.length !== 10)) {
      setFormError(copy.contactInvalid)
      return
    }

    setContactBusy(true)
    setFormError('')
    try {
      const payload = email ? { email: value } : { mobile: value }
      const pending = await beginContactChange(payload)
      setContactChallenge(pending)
      setContactOtp('')
      setContactResendSeconds(pending?.resendAfterSeconds || 60)
    } catch (error) {
      setFormError(error?.message || copy.contactInvalid)
    } finally {
      setContactBusy(false)
    }
  }

  const handleVerifyContactChange = async (event) => {
    event.preventDefault()
    if (!/^\d{6}$/.test(contactOtp)) {
      setFormError(copy.verificationCode)
      return
    }
    setContactBusy(true)
    setFormError('')
    try {
      await verifyContactChange({ challengeId: contactChallenge.challengeId, code: contactOtp })
      closeModal()
      showToast(copy.contactUpdated)
    } catch (error) {
      setFormError(error?.message || copy.contactInvalid)
    } finally {
      setContactBusy(false)
    }
  }

  const handleResendContactCode = async () => {
    if (contactResendSeconds > 0 || contactBusy || !contactChallenge) return
    setContactBusy(true)
    setFormError('')
    try {
      const result = await resendContactChange(contactChallenge.challengeId)
      setContactChallenge((current) => ({ ...current, ...result }))
      setContactResendSeconds(result?.resendAfterSeconds || 60)
    } catch (error) {
      setFormError(error?.message || copy.contactInvalid)
    } finally {
      setContactBusy(false)
    }
  }

  const handleLanguagePick = (nextLanguage) => {
    setLanguage(nextLanguage)
    showToast(COPY[nextLanguage]?.languageUpdated || COPY.en.languageUpdated)
  }

  const handleSpeechRateChange = (event) => {
    const nextRate = event.target.value
    try {
      localStorage.setItem('shetimitra-speech-rate', nextRate)
      setSpeechRate(nextRate)
      showToast(copy.voiceSaved)
    } catch {
      showToast(copy.saveFailed, 'error')
    }
  }

  const handleSignOut = async () => {
    setSignOutBusy(true)
    try {
      await logout()
      closeModal()
      showToast(copy.signedOut)
    } catch {
      showToast(copy.signOutFailed, 'error')
    } finally {
      setSignOutBusy(false)
    }
  }

  return (
    <div className="sm-page pf-page">
      <header className="pf-page-header">
        <div className="pf-heading-icon" aria-hidden="true">
          <Icon name="user" size={21} />
        </div>
        <div>
          <h1>{copy.title}</h1>
          <p>{copy.subtitle}</p>
        </div>
      </header>

      <div className="pf-layout">
        <section className="pf-profile-card" aria-labelledby="pf-profile-title">
          <div className="pf-profile-cover">
            <span className="pf-cover-mark"><Icon name="leaf" size={24} /></span>
            <span className={`pf-status ${authLoading ? 'is-pending' : isAuthenticated ? 'is-registered' : 'is-guest'}`}>
              <span className="pf-status-dot" />
              {statusLabel}
            </span>
          </div>

          <div className="pf-profile-content">
            <div className="pf-profile-top">
              <div className="pf-avatar-wrap">
                <div className="pf-avatar">
                  {profile.avatarDataUrl ? (
                    <img src={profile.avatarDataUrl} alt={copy.avatarAlt} />
                  ) : (
                    <span>{getInitials(farmerName) || <Icon name="user" size={33} />}</span>
                  )}
                </div>
                <span className="pf-avatar-leaf"><Icon name="leaf" size={15} /></span>
              </div>
              <div className="pf-profile-title-block">
                <span className="pf-eyebrow">{copy.profile}</span>
                <h2 id="pf-profile-title">{displayedName}</h2>
                <p>{copy.profileIntro}</p>
              </div>
              <button type="button" className="pf-button pf-button-outline" onClick={() => openModal('profile')}>
                <Icon name="settings" size={16} />
                <span>{copy.editProfile}</span>
              </button>
            </div>

            <div className="pf-details-grid">
              <div className="pf-detail">
                <span className="pf-detail-icon"><Icon name="user" size={17} /></span>
                <span className="pf-detail-copy">
                  <small>{copy.contact}</small>
                  <strong>{contactValue || copy.notAdded}</strong>
                </span>
              </div>
              <div className="pf-detail">
                <span className="pf-detail-icon"><Icon name="mapPin" size={17} /></span>
                <span className="pf-detail-copy">
                  <small>{copy.location}</small>
                  <strong>{displayedDistrict || copy.notAdded}</strong>
                </span>
              </div>
              <div className="pf-detail">
                <span className="pf-detail-icon"><Icon name="sprout" size={17} /></span>
                <span className="pf-detail-copy">
                  <small>{copy.farmSize}</small>
                  <strong>{farmSizeLabel}</strong>
                </span>
              </div>
              <div className="pf-detail">
                <span className="pf-detail-icon"><Icon name="history" size={17} /></span>
                <span className="pf-detail-copy">
                  <small>{copy.joined}</small>
                  <strong>{isAuthenticated ? joinedDate : copy.notAvailable}</strong>
                </span>
              </div>
            </div>

            <div className="pf-local-note">
              <Icon name="info" size={15} />
              <span>{isAuthenticated ? copy.accountProfileNote : copy.localProfile}</span>
            </div>
          </div>
        </section>

        <div className="pf-side-column">
          <section className="pf-panel pf-language-panel" aria-labelledby="pf-language-title">
            <div className="pf-panel-heading">
              <span className="pf-panel-icon"><Icon name="globe" size={19} /></span>
              <div>
                <h2 id="pf-language-title">{copy.language}</h2>
                <p>{copy.languageDescription}</p>
              </div>
            </div>

            <div className="pf-language-list" role="group" aria-label={copy.language}>
              {LANGUAGES.map((item) => {
                const active = language === item.code
                return (
                  <button
                    type="button"
                    key={item.code}
                    className={`pf-language-option${active ? ' is-active' : ''}`}
                    onClick={() => handleLanguagePick(item.code)}
                    aria-pressed={active}
                  >
                    <span className="pf-language-copy">
                      <strong>{item.native}</strong>
                      <small>{item.english}</small>
                    </span>
                    <span className="pf-language-check">
                      {active && <Icon name="check" size={15} />}
                    </span>
                  </button>
                )
              })}
            </div>

            <label className="pf-speed-setting" htmlFor="pf-speech-rate">
              <span>
                <strong>{copy.voiceSpeed}</strong>
                <small>{copy.slow} · {copy.normal} · {copy.fast}</small>
              </span>
              <select id="pf-speech-rate" value={speechRate} onChange={handleSpeechRateChange}>
                <option value="slow">{copy.slow}</option>
                <option value="normal">{copy.normal}</option>
                <option value="fast">{copy.fast}</option>
              </select>
            </label>
          </section>

          <section className="pf-panel pf-account-panel" aria-labelledby="pf-account-title">
            <div className="pf-panel-heading">
              <span className="pf-panel-icon is-account"><Icon name="shieldCheck" size={19} /></span>
              <div>
                <h2 id="pf-account-title">{copy.account}</h2>
                <p>{copy.accountDescription}</p>
              </div>
            </div>

            {isAuthenticated ? (
              <div className="pf-account-details">
                <div className="pf-account-row">
                  <span>{copy.accountName}</span>
                  <strong>{user?.name || copy.notAdded}</strong>
                </div>
                <div className="pf-account-row">
                  <span>{copy.accountContact}</span>
                  <strong>{accountContact || copy.notAdded}</strong>
                </div>
                <button type="button" className="pf-text-button" onClick={() => openModal('contact')}>
                  <Icon name="settings" size={15} />
                  {copy.editContact}
                </button>
              </div>
            ) : (
              <div className="pf-guest-account">
                <span className="pf-guest-icon"><Icon name="user" size={19} /></span>
                <p>{copy.guestDescription}</p>
                <div className="pf-account-row">
                  <span>{copy.localContact}</span>
                  <strong>{contactValue || copy.notAdded}</strong>
                </div>
                <Link to="/auth" className="pf-text-button">
                  <Icon name="settings" size={15} />
                  {copy.signInCreate}
                </Link>
              </div>
            )}

            {isAuthenticated && (
            <button
              type="button"
              className="pf-signout-button"
              onClick={() => openModal('signout')}
              disabled={authLoading}
            >
              <Icon name="logout" size={17} />
              <span>{copy.signOut}</span>
            </button>
            )}
          </section>
        </div>
      </div>

      {modal && (
        <div
          className={`pf-modal-backdrop${modalClosing ? ' is-closing' : ''}`}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeModal()
          }}
        >
          <section
            ref={modalRef}
            className={`pf-modal${modalClosing ? ' is-closing' : ''}`}
            role="dialog"
            aria-modal="true"
            aria-labelledby="pf-modal-title"
            tabIndex={-1}
          >
            {modal === 'profile' && draft && (
              <>
                <header className="pf-modal-header">
                  <div>
                    <span className="pf-eyebrow">{copy.profile}</span>
                    <h2 id="pf-modal-title">{copy.editProfile}</h2>
                  </div>
                  <button type="button" className="pf-modal-close" onClick={closeModal} aria-label={copy.close}>
                    <Icon name="x" size={19} />
                  </button>
                </header>
                <form className="pf-modal-form" onSubmit={handleSaveProfile}>
                  <div className="pf-photo-row">
                    <div className="pf-avatar pf-avatar-modal">
                      {draft.avatarDataUrl ? (
                        <img src={draft.avatarDataUrl} alt={copy.avatarAlt} />
                      ) : (
                        <span>{getInitials(draft.farmerName) || <Icon name="user" size={29} />}</span>
                      )}
                    </div>
                    <div className="pf-photo-copy">
                      <strong>{copy.photo}</strong>
                      <small>{copy.photoHint}</small>
                      <div className="pf-photo-actions">
                        <button type="button" className="pf-small-button" onClick={() => avatarInputRef.current?.click()}>
                          <Icon name="upload" size={14} />
                          {copy.changePhoto}
                        </button>
                        {draft.avatarDataUrl && (
                          <button
                            type="button"
                            className="pf-remove-photo"
                            onClick={() => setDraft((current) => ({ ...current, avatarDataUrl: '' }))}
                          >
                            {copy.removePhoto}
                          </button>
                        )}
                      </div>
                      <input
                        ref={avatarInputRef}
                        className="pf-hidden-input"
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleAvatarChange}
                        aria-label={copy.changePhoto}
                      />
                    </div>
                  </div>

                  <div className="pf-form-grid">
                    <label className="pf-field">
                      <span>{copy.farmerName}</span>
                      <input
                        type="text"
                        value={draft.farmerName}
                        onChange={(event) => setDraft((current) => ({ ...current, farmerName: event.target.value }))}
                        autoComplete="name"
                        maxLength={100}
                        required
                      />
                    </label>
                    <label className="pf-field">
                      <span>{copy.contact}</span>
                      <input
                        type="text"
                        inputMode="text"
                        value={draft.contact}
                        onChange={(event) => setDraft((current) => ({ ...current, contact: event.target.value }))}
                        placeholder={copy.contactPlaceholder}
                        readOnly={isAuthenticated}
                        autoComplete="email"
                      />
                      {isAuthenticated && <small>{copy.contactUnavailable}</small>}
                    </label>
                    <label className="pf-field">
                      <span>{copy.district}</span>
                      <select
                        value={draft.district}
                        onChange={(event) => setDraft((current) => ({ ...current, district: event.target.value }))}
                      >
                        {DISTRICTS.map((district) => <option key={district} value={district}>{district}</option>)}
                      </select>
                    </label>
                    <label className="pf-field">
                      <span>{copy.farmSizeInput}</span>
                      <input
                        type="number"
                        min="0"
                        step="0.1"
                        value={draft.farmSize}
                        onChange={(event) => setDraft((current) => ({ ...current, farmSize: event.target.value }))}
                        inputMode="decimal"
                      />
                    </label>
                  </div>

                  <p className="pf-modal-note"><Icon name="info" size={15} />{isAuthenticated ? copy.accountProfileNote : copy.guestEditNote}</p>
                  {formError && <p className="pf-form-error" role="alert">{formError}</p>}
                  <footer className="pf-modal-actions">
                    <button type="button" className="pf-button pf-button-muted" onClick={closeModal}>{copy.cancel}</button>
                    <button type="submit" className="pf-button pf-button-primary" disabled={profileSaveBusy}>
                      {profileSaveBusy ? <span className="pf-spinner" aria-hidden="true" /> : <Icon name="check" size={16} />}
                      {copy.saveChanges}
                    </button>
                  </footer>
                </form>
              </>
            )}

            {modal === 'contact' && (
              <>
                <header className="pf-modal-header">
                  <div>
                    <span className="pf-eyebrow">{copy.account}</span>
                    <h2 id="pf-modal-title">{copy.contactTitle}</h2>
                  </div>
                  <button type="button" className="pf-modal-close" onClick={closeModal} aria-label={copy.close}>
                    <Icon name="x" size={19} />
                  </button>
                </header>
                <form
                  className="pf-contact-modal-body"
                  onSubmit={contactChallenge ? handleVerifyContactChange : handleStartContactChange}
                >
                  <div className="pf-contact-value">
                    <span className="pf-detail-icon"><Icon name="user" size={17} /></span>
                    <div><small>{copy.accountContact}</small><strong>{accountContact || copy.notAdded}</strong></div>
                  </div>
                  {!contactChallenge ? (
                    <>
                      <label className="pf-field pf-contact-new-field">
                        <span>{copy.newContact}</span>
                        <input
                          type="text"
                          value={contactDraft}
                          onChange={(event) => setContactDraft(event.target.value)}
                          autoComplete="email"
                          required
                        />
                      </label>
                      <p className="pf-modal-note"><Icon name="info" size={15} />{copy.contactUnavailable}</p>
                    </>
                  ) : (
                    <>
                      <p className="pf-contact-code-label">
                        {copy.codeSentTo} <strong>{contactChallenge.destination}</strong>
                      </p>
                      <label className="pf-field">
                        <span>{copy.verificationCode}</span>
                        <input
                          type="text"
                          inputMode="numeric"
                          autoComplete="one-time-code"
                          maxLength={6}
                          pattern="[0-9]{6}"
                          value={contactOtp}
                          onChange={(event) => setContactOtp(event.target.value.replace(/\D/g, '').slice(0, 6))}
                          required
                        />
                      </label>
                      <div className="pf-contact-resend">
                        <span>{contactResendSeconds > 0 ? `${copy.resendCountdown} ${contactResendSeconds}s` : ''}</span>
                        <button
                          type="button"
                          className="pf-text-button"
                          onClick={handleResendContactCode}
                          disabled={contactBusy || contactResendSeconds > 0}
                        >
                          {copy.resendCode}
                        </button>
                      </div>
                    </>
                  )}
                  {formError && <p className="pf-form-error" role="alert">{formError}</p>}
                  <footer className="pf-modal-actions">
                    <button type="button" className="pf-button pf-button-muted" onClick={closeModal} disabled={contactBusy}>
                      {copy.cancel}
                    </button>
                    <button type="submit" className="pf-button pf-button-primary" disabled={contactBusy}>
                      {contactBusy ? <span className="pf-spinner" aria-hidden="true" /> : <Icon name="check" size={16} />}
                      {contactChallenge ? copy.verifyAndSave : copy.sendCode}
                    </button>
                  </footer>
                </form>
              </>
            )}

            {modal === 'signout' && (
              <>
                <header className="pf-modal-header">
                  <div>
                    <span className="pf-eyebrow">{copy.account}</span>
                    <h2 id="pf-modal-title">{copy.signOutTitle}</h2>
                  </div>
                  <button type="button" className="pf-modal-close" onClick={closeModal} aria-label={copy.close}>
                    <Icon name="x" size={19} />
                  </button>
                </header>
                <div className="pf-signout-confirm">
                  <span className="pf-signout-icon"><Icon name="logout" size={22} /></span>
                  <p>{copy.signOutDescription}</p>
                  <footer className="pf-modal-actions">
                    <button type="button" className="pf-button pf-button-muted" onClick={closeModal} disabled={signOutBusy}>
                      {copy.cancel}
                    </button>
                    <button type="button" className="pf-button pf-button-danger" onClick={handleSignOut} disabled={signOutBusy}>
                      <Icon name="logout" size={16} />
                      {signOutBusy ? copy.signingOut : copy.confirmSignOut}
                    </button>
                  </footer>
                </div>
              </>
            )}
          </section>
        </div>
      )}

      {toast && (
        <div className={`pf-toast${toast.type === 'error' ? ' is-error' : ''}`} role="status" aria-live="polite">
          <Icon name={toast.type === 'error' ? 'alertTriangle' : 'check'} size={17} />
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  )
}
