import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Icon } from '../components/Icons.jsx'
import { useLanguage } from '../i18n.jsx'
import { askFarmingAssistant } from '../services/assistantService.js'

const COPY = {
  en: {
    title: 'Voice Farming Help',
    subtitle: 'Tap the mic and ask a question, or type below.',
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
    subtitle: 'माईकवर दाबून प्रश्न विचारा किंवा खाली टाइप करा.',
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
    subtitle: 'माइक दबाकर सवाल पूछें या नीचे लिखें।',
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
    <div className="sm-page">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="sm-page-header">
          <h1 className="sm-page-title">{copy.title}</h1>
          <p className="sm-page-subtitle">{copy.subtitle}</p>
        </div>

        <Link to="/scan" className="sm-btn-secondary">
          <Icon name="camera" size={17} />
          <span>{copy.checkLeaf}</span>
        </Link>
      </header>

      {/* Big Simple Tap-to-Speak Card */}
      <section className="sm-card flex flex-col items-center gap-3 py-6 text-center">
        <button
          type="button"
          onClick={toggleVoice}
          className={`flex h-20 w-20 items-center justify-center rounded-full transition ${
            listening
              ? 'bg-[#9C2F26] text-white ring-8 ring-[#FDF2F1]'
              : 'bg-[#246B3C] text-white ring-8 ring-[#EEF5EF] hover:bg-[#1D5730]'
          }`}
          aria-label={listening ? copy.listening : copy.tapSpeak}
        >
          <Icon name={listening ? 'check' : 'mic'} size={34} />
        </button>
        <strong className="text-base text-[#26352B]">
          {listening ? copy.listening : copy.tapSpeak}
        </strong>
        {error && (
          <p role="alert" className="text-sm text-[#9C2F26]">
            {error}
          </p>
        )}
      </section>

      {/* Sample Quick Questions */}
      <div className="flex flex-wrap gap-2">
        {copy.samples.map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => sendQuery(q)}
            disabled={busy}
            className="rounded-full border border-[#DCE6DE] bg-white px-3.5 py-2 text-xs font-semibold text-[#26352B] transition hover:border-[#246B3C] hover:bg-[#EEF5EF]"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Chat Messages */}
      <section className="sm-card space-y-3">
        <div className="max-h-[380px] space-y-3 overflow-y-auto pr-1">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  msg.sender === 'user'
                    ? 'bg-[#246B3C] text-white'
                    : 'border border-[#DCE6DE] bg-[#F8FBF8] text-[#26352B]'
                }`}
              >
                <p className="whitespace-pre-line">{msg.text}</p>
                {msg.sender === 'assistant' && (
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    {window.speechSynthesis && (
                      <button
                        type="button"
                        onClick={() => speak(msg.id, msg.text)}
                        className="inline-flex items-center gap-1 rounded-full bg-[#EEF5EF] px-2.5 py-1 text-xs font-semibold text-[#246B3C]"
                      >
                        <Icon name={speakingId === msg.id ? 'pause' : 'volume'} size={13} />
                        <span>{speakingId === msg.id ? copy.stopVoice : copy.listenReply}</span>
                      </button>
                    )}
                    {msg.isMockData && <span className="sm-badge sm-badge-mock">{copy.offlineNote}</span>}
                  </div>
                )}
              </div>
            </div>
          ))}
          {busy && <p className="text-xs font-medium text-[#56695D]">{copy.thinking}</p>}
        </div>

        {/* Text Composer */}
        <form
          onSubmit={(e) => {
            e.preventDefault()
            sendQuery(input)
          }}
          className="flex gap-2 border-t border-[#DCE6DE] pt-3"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={copy.placeholder}
            className="flex-1 rounded-xl border border-[#DCE6DE] bg-[#F8FBF8] px-3.5 py-2.5 text-sm text-[#26352B] outline-none focus:border-[#246B3C]"
          />
          <button
            type="submit"
            disabled={!input.trim() || busy}
            className="sm-btn-primary px-4"
          >
            <Icon name="arrow" size={18} />
            <span className="sr-only sm:not-sr-only">{copy.send}</span>
          </button>
        </form>
      </section>
    </div>
  )
}
