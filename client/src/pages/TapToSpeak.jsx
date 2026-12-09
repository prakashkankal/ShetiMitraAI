import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Icon } from '../components/Icons.jsx'
import { useLanguage } from '../i18n.jsx'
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
    listening: 'Listening... Tap again to send',
    placeholder: 'Type your farming question...',
    send: 'Send',
    thinking: 'Getting advice...',
    listenReply: 'Listen',
    stopVoice: 'Stop',
    offlineNote: 'Offline guide reply (voice server unreachable)',
    noSpeechSupport: 'Voice input is not supported in this browser. You can type your question below.',
    micDenied: 'Microphone permission was denied.',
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
    listening: 'ऐकत आहे... पाठवण्यासाठी पुन्हा दाबा',
    placeholder: 'तुमचा शेतीविषयक प्रश्न लिहा...',
    send: 'पाठवा',
    thinking: 'सल्ला शोधत आहे...',
    listenReply: 'ऐका',
    stopVoice: 'थांबवा',
    offlineNote: 'ऑफलाइन मार्गदर्शक उत्तर (सर्व्हरशी संपर्क नाही)',
    noSpeechSupport: 'या ब्राउझरमध्ये आवाज ओळख उपलब्ध नाही. कृपया खाली प्रश्न लिहा.',
    micDenied: 'मायक्रोफोन वापरण्याची परवानगी नाकारली आहे.',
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
    listening: 'सुन रहे हैं... भेजने के लिए फिर दबाएं',
    placeholder: 'अपना खेती का सवाल लिखें...',
    send: 'भेजें',
    thinking: 'सलाह ला रहे हैं...',
    listenReply: 'सुनें',
    stopVoice: 'रोकें',
    offlineNote: 'ऑफ़लाइन गाइड उत्तर (सर्वर उपलब्ध नहीं)',
    noSpeechSupport: 'इस ब्राउज़र में बोलकर पूछने की सुविधा नहीं है। कृपया नीचे लिखें।',
    micDenied: 'माइक्रोफ़ोन की अनुमति नहीं मिली।',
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
  const copy = COPY[language] || COPY.en

  const [messages, setMessages] = useState([
    { id: 'welcome', sender: 'assistant', text: copy.greeting, isMockData: false },
  ])
  const [input, setInput] = useState('')
  const [listening, setListening] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [speakingId, setSpeakingId] = useState('')

  const recognitionRef = useRef(null)
  const transcriptRef = useRef('')

  useEffect(() => {
    setMessages((prev) =>
      prev.length === 1 && prev[0].id === 'welcome'
        ? [{ id: 'welcome', sender: 'assistant', text: copy.greeting, isMockData: false }]
        : prev
    )
  }, [copy.greeting])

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
    if (!window.speechSynthesis) return
    if (speakingId === msgId) {
      window.speechSynthesis.cancel()
      setSpeakingId('')
      return
    }
    window.speechSynthesis.cancel()
    const utter = new SpeechSynthesisUtterance(text.replace(/[•*#_]/g, ''))
    utter.lang = language === 'mr' ? 'mr-IN' : language === 'hi' ? 'hi-IN' : 'en-IN'
    utter.rate = 0.92
    utter.onstart = () => setSpeakingId(msgId)
    utter.onend = () => setSpeakingId('')
    utter.onerror = () => setSpeakingId('')
    window.speechSynthesis.speak(utter)
  }

  const sendQuery = async (rawText) => {
    const query = rawText.trim()
    if (!query || busy) return
    setError('')
    setInput('')

    const userMsg = { id: `u-${Date.now()}`, sender: 'user', text: query }
    setMessages((prev) => [...prev, userMsg])
    setBusy(true)

    try {
      const res = await askFarmingAssistant({ text: query, language })
      const replyId = `a-${Date.now()}`
      setMessages((prev) => [
        ...prev,
        {
          id: replyId,
          sender: 'assistant',
          text: res.reply,
          isMockData: res.isMockData,
        },
      ])
    } catch (err) {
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
      if (transcriptRef.current.trim()) {
        sendQuery(transcriptRef.current)
        transcriptRef.current = ''
      }
      return
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SpeechRecognition) {
      setError(copy.noSpeechSupport)
      return
    }

    try {
      const recognition = new SpeechRecognition()
      recognitionRef.current = recognition
      recognition.continuous = false
      recognition.interimResults = true
      recognition.lang = language === 'mr' ? 'mr-IN' : language === 'hi' ? 'hi-IN' : 'en-IN'
      transcriptRef.current = ''

      recognition.onstart = () => setListening(true)
      recognition.onresult = (event) => {
        let text = ''
        for (let i = event.resultIndex; i < event.results.length; i++) {
          text += event.results[i][0].transcript
        }
        transcriptRef.current = text
        setInput(text)
      }
      recognition.onerror = (event) => {
        setListening(false)
        setError(event.error === 'not-allowed' ? copy.micDenied : copy.noSpeechSupport)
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
            >
              <Icon name="mic" size={36} />
            </button>
            <strong>{listening ? copy.listening : copy.tapSpeak}</strong>
          </div>

          {error && <p role="alert" className="vh-error">{error}</p>}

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
              <p>{copy.conversationHint}</p>
            </div>
          </header>

          <div className="vh-chat-log" role="log" aria-live="polite">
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
            />
            <button
              type="submit"
              disabled={!input.trim() || busy}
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
