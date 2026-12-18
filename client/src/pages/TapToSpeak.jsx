import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Icon } from '../components/Icons.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { useLanguage } from '../i18n.jsx'
import { apiGetDetectionChat, apiPostDetectionChat } from '../lib/api.js'
import { askFarmingAssistant } from '../services/assistantService.js'
import './TapToSpeak.css'

const COPY = {
  en: {
    title: 'Voice Help',
    subtitle: 'Ask farming questions and get clear, practical advice.',
    askHeading: 'Ask in Your Language',
    askDescription: 'Speak naturally and get help with your crops.',
    quickQuestions: 'Quick questions',
    conversation: 'Your conversation',
    conversationHint: 'Ask about crop health, pests, watering, and more.',
    languageName: 'English',
    tapSpeak: 'Tap to Speak',
    listening: 'Listening... Stop, edit the transcript, then send',
    placeholder: 'Type your farming question...',
    send: 'Send',
    thinking: 'Getting advice...',
    listenReply: 'Listen',
    stopVoice: 'Stop',
    offlineNote: 'Offline guide reply (voice server unreachable)',
    noSpeechSupport: 'Voice input is not supported in this browser. You can type your question below.',
    micDenied: 'Microphone permission was denied.',
    speechNetworkError: 'Speech recognition could not connect. Type your question and send it.',
    speechUnavailable: 'No speech voice is available for this language on this device.',
    scanContextHint: (crop, disease) => `Chat is using this scan: ${crop} · ${disease}`,
    scanGreeting: (crop, disease) => `I have this saved scan as context: ${crop} · ${disease}. What would you like to know?`,
    scanChatUnavailable: 'This scan chat is unavailable. Sign in and use a saved scan to keep the conversation linked.',
    scanChatLoadError: 'Could not load this scan conversation. Please retry.',
    checkLeaf: 'Have a leaf photo? Detect Disease',
    greeting: 'Hello! Ask me about tomato spots, pests, watering, or fertilizer.',
    samples: [
      'Tomato leaves have brown spots, what should I do?',
      'When should I water tomato plants?',
      'How to stop whiteflies on tomato?',
    ],
  },
  mr: {
    title: 'आवाज शेती मदत',
    subtitle: 'शेतीविषयक प्रश्न विचारा आणि सोपा, उपयुक्त सल्ला मिळवा.',
    askHeading: 'तुमच्या भाषेत विचारा',
    askDescription: 'नैसर्गिकपणे बोला आणि पिकांसाठी मदत मिळवा.',
    quickQuestions: 'झटपट प्रश्न',
    conversation: 'तुमचा संवाद',
    conversationHint: 'पीक आरोग्य, कीड, पाणी आणि इतर प्रश्न विचारा.',
    languageName: 'मराठी',
    tapSpeak: 'बोलण्यासाठी दाबा',
    listening: 'ऐकत आहे... थांबवा, मजकूर दुरुस्त करा आणि पाठवा',
    placeholder: 'तुमचा शेतीविषयक प्रश्न लिहा...',
    send: 'पाठवा',
    thinking: 'सल्ला शोधत आहे...',
    listenReply: 'ऐका',
    stopVoice: 'थांबवा',
    offlineNote: 'ऑफलाइन मार्गदर्शक उत्तर (सर्व्हरशी संपर्क नाही)',
    noSpeechSupport: 'या ब्राउझरमध्ये आवाज ओळख उपलब्ध नाही. कृपया खाली प्रश्न लिहा.',
    micDenied: 'मायक्रोफोन वापरण्याची परवानगी नाकारली आहे.',
    speechNetworkError: 'आवाज ओळख सेवा जोडली गेली नाही. प्रश्न लिहून पाठवा.',
    speechUnavailable: 'या डिव्हाइसवर या भाषेसाठी आवाज उपलब्ध नाही.',
    scanContextHint: (crop, disease) => `या तपासणीचा संदर्भ वापरत आहे: ${crop} · ${disease}`,
    scanGreeting: (crop, disease) => `जतन केलेल्या तपासणीचा संदर्भ: ${crop} · ${disease}. तुम्हाला काय जाणून घ्यायचे आहे?`,
    scanChatUnavailable: 'या तपासणीची चॅट उपलब्ध नाही. संभाषण जोडण्यासाठी साइन इन करून जतन केलेली तपासणी वापरा.',
    scanChatLoadError: 'तपासणीचे संभाषण लोड झाले नाही. कृपया पुन्हा प्रयत्न करा.',
    checkLeaf: 'पानाचा फोटो आहे का? रोग तपासा',
    greeting: 'नमस्कार! टोमॅटोवरील डाग, कीड, पाणी किंवा खताविषयी प्रश्न विचारा.',
    samples: [
      'टोमॅटोच्या पानांवर तपकिरी डाग पडले आहेत, काय करावे?',
      'टोमॅटो पिकाला पाणी कधी द्यावे?',
      'पांढरी माशी कशी नियंत्रित करावी?',
    ],
  },
  hi: {
    title: 'आवाज खेती मदद',
    subtitle: 'खेती के सवाल पूछें और आसान, उपयोगी सलाह पाएं।',
    askHeading: 'अपनी भाषा में पूछें',
    askDescription: 'स्वाभाविक रूप से बोलें और फसल की मदद पाएं।',
    quickQuestions: 'झटपट सवाल',
    conversation: 'आपकी बातचीत',
    conversationHint: 'फसल, कीट, सिंचाई और देखभाल के बारे में पूछें।',
    languageName: 'हिंदी',
    tapSpeak: 'बोलने के लिए दबाएं',
    listening: 'सुन रहे हैं... रोकें, लिखे शब्द सुधारें और भेजें',
    placeholder: 'अपना खेती का सवाल लिखें...',
    send: 'भेजें',
    thinking: 'सलाह ला रहे हैं...',
    listenReply: 'सुनें',
    stopVoice: 'रोकें',
    offlineNote: 'ऑफ़लाइन गाइड उत्तर (सर्वर उपलब्ध नहीं)',
    noSpeechSupport: 'इस ब्राउज़र में बोलकर पूछने की सुविधा नहीं है। कृपया नीचे लिखें।',
    micDenied: 'माइक्रोफ़ोन की अनुमति नहीं मिली।',
    speechNetworkError: 'वाणी पहचान सेवा से जुड़ नहीं सके। सवाल लिखकर भेजें।',
    speechUnavailable: 'इस डिवाइस पर इस भाषा के लिए आवाज उपलब्ध नहीं है।',
    scanContextHint: (crop, disease) => `इस स्कैन का संदर्भ उपयोग हो रहा है: ${crop} · ${disease}`,
    scanGreeting: (crop, disease) => `सहेजे गए स्कैन का संदर्भ: ${crop} · ${disease}। आप क्या जानना चाहेंगे?`,
    scanChatUnavailable: 'इस स्कैन की चैट उपलब्ध नहीं है। बातचीत जोड़ने के लिए साइन इन करके सहेजा गया स्कैन खोलें।',
    scanChatLoadError: 'स्कैन बातचीत लोड नहीं हुई। कृपया फिर कोशिश करें।',
    checkLeaf: 'पत्ती की फोटो है? रोग जांचें',
    greeting: 'नमस्ते! टमाटर के धब्बे, कीट, सिंचाई या खाद के बारे में पूछें।',
    samples: [
      'टमाटर की पत्तियों पर भूरे धब्बे हैं, क्या करें?',
      'टमाटर में सिंचाई कब करनी चाहिए?',
      'सफेद मक्खी से फसल कैसे बचाएं?',
    ],
  },
}

export default function TapToSpeak() {
  const { language } = useLanguage()
  const { isAuthenticated } = useAuth()
  const location = useLocation()
  const copy = COPY[language] || COPY.en
  const routeState = location.state || {}
  const scanContext = routeState.result || null
  const scanId = routeState.scanId || scanContext?.scanId || ''
  const canUseScanChat = !scanId || (
    isAuthenticated && scanContext?.chatAvailable !== false
  )

  const [messages, setMessages] = useState([
    { id: 'welcome', sender: 'assistant', text: copy.greeting, isMockData: false },
  ])
  const [input, setInput] = useState('')
  const [listening, setListening] = useState(false)
  const [busy, setBusy] = useState(false)
  const [loadingHistory, setLoadingHistory] = useState(false)
  const [error, setError] = useState('')
  const [speakingId, setSpeakingId] = useState('')

  const recognitionRef = useRef(null)
  const transcriptRef = useRef('')

  useEffect(() => {
    setMessages((prev) =>
      prev.length === 1 && prev[0].id === 'welcome'
        ? [{
            id: 'welcome',
            sender: 'assistant',
            text: copy.greeting,
            isMockData: false,
          }]
        : prev
    )
  }, [copy.greeting])

  useEffect(() => {
    let active = true
    const scanGreeting = scanContext?.diseaseName
      ? copy.scanGreeting(scanContext.cropType, scanContext.diseaseName)
      : copy.greeting

    setInput('')
    setError('')
    if (!scanId) {
      setLoadingHistory(false)
      setMessages([{ id: 'welcome', sender: 'assistant', text: copy.greeting, isMockData: false }])
      return () => { active = false }
    }

    if (!canUseScanChat) {
      setLoadingHistory(false)
      setMessages([{ id: 'welcome', sender: 'assistant', text: scanGreeting, isMockData: false }])
      setError(copy.scanChatUnavailable)
      return () => { active = false }
    }

    setLoadingHistory(true)
    apiGetDetectionChat(scanId)
      .then((response) => {
        if (!active) return
        const history = (response?.data?.messages || []).map((message, index) => ({
          id: message._id || `${message.sender}-${index}`,
          sender: message.sender,
          text: message.text,
        }))
        setMessages(history.length
          ? history
          : [{ id: 'welcome', sender: 'assistant', text: scanGreeting, isMockData: false }])
      })
      .catch((err) => {
        if (active) setError(err.message || copy.scanChatLoadError)
      })
      .finally(() => {
        if (active) setLoadingHistory(false)
      })

    return () => { active = false }
  }, [canUseScanChat, copy, scanContext, scanId])

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort()
        } catch {
          // ignore
        }
      }
      if (window.speechSynthesis) window.speechSynthesis.cancel()
    }
  }, [])

  const speak = (msgId, text) => {
    if (!window.speechSynthesis || typeof SpeechSynthesisUtterance === 'undefined') return
    if (speakingId === msgId) {
      window.speechSynthesis.cancel()
      setSpeakingId('')
      return
    }
    window.speechSynthesis.cancel()
    const utter = new SpeechSynthesisUtterance(text.replace(/[•*#_]/g, ''))
    const locale = language === 'mr' ? 'mr-IN' : language === 'hi' ? 'hi-IN' : 'en-IN'
    const voices = window.speechSynthesis.getVoices()
    const preferredVoice = voices.find((voice) => voice.lang.toLowerCase() === locale.toLowerCase())
      || voices.find((voice) => voice.lang.toLowerCase().startsWith(locale.slice(0, 2).toLowerCase()))
    if (voices.length && !preferredVoice) {
      setError(copy.speechUnavailable)
      return
    }
    if (preferredVoice) utter.voice = preferredVoice
    utter.lang = locale
    utter.rate = 0.92
    utter.onstart = () => setSpeakingId(msgId)
    utter.onend = () => setSpeakingId('')
    utter.onerror = () => {
      setSpeakingId('')
      setError(copy.speechUnavailable)
    }
    window.speechSynthesis.speak(utter)
  }

  const sendQuery = async (rawText) => {
    const query = rawText.trim()
    if (!query || busy || loadingHistory) return
    if (scanId && !canUseScanChat) {
      setError(copy.scanChatUnavailable)
      return
    }
    setError('')
    if (listening && recognitionRef.current) {
      recognitionRef.current.stop()
      setListening(false)
    }

    const userMsg = { id: `u-${Date.now()}`, sender: 'user', text: query }
    setMessages((prev) => [...prev, userMsg])
    setBusy(true)

    try {
      if (scanId) {
        const response = await apiPostDetectionChat(scanId, query, language)
        const history = (response?.data?.messages || []).map((message, index) => ({
          id: message._id || `${message.sender}-${index}`,
          sender: message.sender,
          text: message.text,
        }))
        if (!response?.data?.reply) throw new Error(copy.scanChatLoadError)
        setMessages(history)
      } else {
        const response = await askFarmingAssistant({ text: query, language })
        setMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            sender: 'assistant',
            text: response.reply,
            isMockData: response.isMockData,
          },
        ])
      }
      setInput('')
    } catch (err) {
      setMessages((prev) => prev.filter((message) => message.id !== userMsg.id))
      setInput(query)
      setError(err.message || 'Could not get response.')
    } finally {
      setBusy(false)
    }
  }

  const toggleVoice = () => {
    setError('')
    if (listening) {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop()
        } catch {
          // ignore
        }
      }
      setListening(false)
      return
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SpeechRecognition) {
      setError(copy.noSpeechSupport)
      return
    }

    try {
      if (window.speechSynthesis) window.speechSynthesis.cancel()
      setSpeakingId('')
      const recognition = new SpeechRecognition()
      recognitionRef.current = recognition
      recognition.continuous = false
      recognition.interimResults = true
      recognition.lang = language === 'mr' ? 'mr-IN' : language === 'hi' ? 'hi-IN' : 'en-IN'
      transcriptRef.current = ''

      recognition.onstart = () => setListening(true)
      recognition.onresult = (event) => {
        let text = ''
        for (let i = 0; i < event.results.length; i++) {
          text += event.results[i][0].transcript
        }
        transcriptRef.current = text
        setInput(text)
      }
      recognition.onerror = (event) => {
        setListening(false)
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          setError(copy.micDenied)
        } else if (event.error === 'network') {
          setError(copy.speechNetworkError)
        } else {
          setError(copy.noSpeechSupport)
        }
      }
      recognition.onend = () => {
        setListening(false)
      }
      recognition.start()
    } catch {
      setListening(false)
      setError(copy.noSpeechSupport)
    }
  }

  return (
    <div className="vh-page">
      <header className="vh-page-header">
        <div>
          <p className="vh-eyebrow">ShetiMitra AI</p>
          <h1>{copy.title}</h1>
          <p className="vh-page-subtitle">{copy.subtitle}</p>
        </div>
        <span className="vh-language-pill">
          <Icon name="globe" size={16} />
          {copy.languageName}
        </span>
      </header>

      <div className="vh-layout">
        <section className="vh-voice-card" aria-labelledby="vh-voice-heading">
          <div className="vh-voice-intro">
            <span className="vh-voice-kicker"><Icon name="leaf" size={15} /> ShetiMitra AI</span>
            <h2 id="vh-voice-heading">{copy.askHeading}</h2>
            <p>{copy.askDescription}</p>
          </div>

          <div className="vh-mic-control">
            <button
              type="button"
              onClick={toggleVoice}
              className={`vh-mic-button${listening ? ' is-listening' : ''}`}
              aria-label={listening ? copy.listening : copy.tapSpeak}
              aria-pressed={listening}
              disabled={busy || loadingHistory || !canUseScanChat}
            >
              <Icon name="mic" size={36} />
            </button>
            <strong>{listening ? copy.listening : copy.tapSpeak}</strong>
          </div>

          {error && <p role="alert" className="vh-error">{error}</p>}

          {!scanId && (
            <div className="vh-quick-questions">
              <h3>{copy.quickQuestions}</h3>
              {copy.samples.map((question) => (
                <button
                  key={question}
                  type="button"
                  onClick={() => sendQuery(question)}
                  disabled={busy}
                  className="vh-question-button"
                >
                  <span>{question}</span>
                  <Icon name="arrow" size={16} />
                </button>
              ))}
            </div>
          )}

          <Link to="/scan" className="vh-scan-link">
            <Icon name="camera" size={16} />
            <span>{copy.checkLeaf}</span>
            <Icon name="arrow" size={14} />
          </Link>
        </section>

        <section className="vh-chat-card" aria-labelledby="vh-chat-heading">
          <header className="vh-chat-header">
            <span className="vh-chat-avatar"><Icon name="sparkles" size={18} /></span>
            <div>
              <h2 id="vh-chat-heading">{copy.conversation}</h2>
              <p>
                {scanId && scanContext?.diseaseName
                  ? copy.scanContextHint(scanContext.cropType, scanContext.diseaseName)
                  : copy.conversationHint}
              </p>
            </div>
          </header>

          <div className="vh-chat-log" role="log" aria-live="polite">
            {loadingHistory && <p className="vh-thinking" role="status">{copy.thinking}</p>}
            {messages.map((message) => (
              <div
                key={message.id}
                className={`vh-message${message.sender === 'user' ? ' user-message' : ' assistant-message'}`}
              >
                <span className="vh-message-avatar">
                  <Icon name={message.sender === 'user' ? 'user' : 'sparkles'} size={16} />
                </span>
                <div className="vh-message-content">
                  <p>{message.text}</p>
                  {message.sender === 'assistant' && (
                    <div className="vh-message-actions">
                      {window.speechSynthesis && (
                        <button
                          type="button"
                          onClick={() => speak(message.id, message.text)}
                          className={`vh-listen-button${speakingId === message.id ? ' is-speaking' : ''}`}
                        >
                          <Icon name={speakingId === message.id ? 'pause' : 'volume'} size={14} />
                          <span>{speakingId === message.id ? copy.stopVoice : copy.listenReply}</span>
                        </button>
                      )}
                      {message.isMockData && <span className="vh-offline-note">{copy.offlineNote}</span>}
                    </div>
                  )}
                </div>
              </div>
            ))}
            {busy && <p className="vh-thinking" role="status">{copy.thinking}</p>}
          </div>

          <form
            onSubmit={(event) => {
              event.preventDefault()
              sendQuery(input)
            }}
            className="vh-composer"
          >
            <input
              type="text"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder={copy.placeholder}
              aria-label={copy.placeholder}
              className="vh-composer-input"
              disabled={busy || loadingHistory || !canUseScanChat}
            />
            <button
              type="submit"
              disabled={!input.trim() || busy || loadingHistory || !canUseScanChat}
              className="vh-send-button"
            >
              <Icon name="arrow" size={18} />
              <span>{copy.send}</span>
            </button>
          </form>
        </section>
      </div>
    </div>
  )
}
