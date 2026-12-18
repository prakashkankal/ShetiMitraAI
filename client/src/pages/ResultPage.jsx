import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { Icon } from '../components/Icons.jsx'
import StatusPanel from '../components/StatusPanel.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { useLanguage } from '../i18n.jsx'
import { apiGetDetectionChat, apiPostDetectionChat } from '../lib/api.js'
import { fetchDiagnosisById, getLastResult, saveScanArchive } from '../services/detectionService.js'
import './scan.css'

const COPY = {
  en: {
    backToScan: 'Analyze Another Image',
    viewHistory: 'View History',
    loadingTitle: 'Loading diagnosis result...',
    notFoundTitle: 'No diagnosis selected',
    notFoundDesc: 'Upload or capture a leaf photo first to see its disease report.',
    sampleBadge: 'Sample Demo Data',
    healthyBadge: 'Healthy Leaf',
    uncertainBadge: 'Result Uncertain',
    unsupportedBadge: 'Not Supported',
    confirmedBadge: 'Model suggests',
    matchLabel: (pct) => `Model score ${pct}% (not calibrated)`,
    uncertainHeading: 'Photo is unclear — please retake in daylight',
    uncertainText:
      'We could not confirm the disease reliably. To protect your crop, we do not suggest chemical sprays when confidence is low. Please take a closer, bright photo or ask your local agricultural officer.',
    unsupportedText: 'The model output does not identify a specific disease in the supported guide. This is not a diagnosis.',
    simpleSummary: 'What this means',
    symptoms: 'Symptoms to look for',
    careSteps: 'How to care for your crop',
    sprayGuide: 'Treatment & spray guidance',
    sprayWarning: 'Always read the product label and check with your local Krishi Kendra before spraying.',
    helpfulTip: 'Farmer tip',
    listen: 'Listen to Advice',
    stopListen: 'Stop Voice',
    chatHistory: 'Follow-up conversation',
    farmer: 'You',
    assistant: 'ShetiMitra',
    archiveWarning: 'The saved photo or conversation could not be loaded from browser storage.',
    advisoryAssistant: 'ShetiMitra',
    askVoice: 'Ask Voice Assistant',
    predictions: 'Top 3 Predictions',
    followUpTitle: 'Ask about this result',
    followUpPlaceholder: 'Ask a question about this result...',
    followUpSend: 'Send',
    followUpThinking: 'Getting an answer...',
    followUpOffline: 'Using the offline farming guide; answers may be limited.',
    followUpError: 'Could not get an answer. Please try again.',
    followUpRetry: 'Retry',
    chatSignIn: 'Sign in to ask questions about this scan.',
    chatNotSaved: 'This scan is not saved to your account, so its chat is unavailable.',
    chatNeedsOwnedScan: 'This scan was not created under your account. Sign in and scan again to use disease chat.',
    signIn: 'Sign in',
    historySaving: 'Saving this scan and chat to History...',
    historySaved: 'This scan and chat are saved in History.',
    historySaveError: 'Could not save this conversation. Please check browser storage and try again.',
    diseaseTitle: 'Disease',
    solutionTitle: 'Solution',
    effectTitle: 'Effect on the crop',
    resultIntro: (name, score) => `The model suggests ${name}; its uncalibrated score is ${score}%.`,
    uncertainIntro: (score) => `This result is uncertain (uncalibrated model score: ${score}%).`,
    uncertainEffect: 'The effect on the crop cannot be determined until the disease is confirmed.',
    noAdvisory: 'No advisory details are available for this result. Please consult a local agricultural expert.',
    safety: 'This is a model suggestion, not a confirmed diagnosis. The displayed score is not a calibrated probability; ask an agricultural expert to verify it.',
  },
  mr: {
    backToScan: 'दुसरे पान तपासा',
    viewHistory: 'इतिहास पहा',
    loadingTitle: 'निकाल लोड होत आहे...',
    notFoundTitle: 'कोणताही निकाल निवडलेला नाही',
    notFoundDesc: 'रोग अहवाल पाहण्यासाठी कृपया पानाचा फोटो तपासा.',
    sampleBadge: 'नमुना डेमो डेटा',
    healthyBadge: 'निरोगी पान',
    uncertainBadge: 'अनिश्चित निकाल',
    unsupportedBadge: 'समर्थित नाही',
    confirmedBadge: 'मॉडेलचा अंदाज',
    matchLabel: (pct) => `मॉडेल गुण ${pct}% (कॅलिब्रेटेड नाहीत)`,
    uncertainHeading: 'फोटो स्पष्ट नाही — कृपया उजेडात पुन्हा फोटो घ्या',
    uncertainText:
      'रोगाची खात्रीशीर ओळख होऊ शकली नाही. पिकाच्या सुरक्षिततेसाठी आम्ही कमी खात्री असताना औषध फवारणी सुचवत नाही. कृपया दिवसाच्या उजेडात जवळून स्पष्ट फोटो घ्या.',
    unsupportedText: 'मॉडेलचा निकाल समर्थित मार्गदर्शकातील विशिष्ट रोग ओळखत नाही. हे निदान नाही.',
    simpleSummary: 'सोप्या भाषेत माहिती',
    symptoms: 'पानावरील लक्षणे',
    careSteps: 'पिकाची काळजी कशी घ्यावी',
    sprayGuide: 'औषध व फवारणी मार्गदर्शन',
    sprayWarning: 'फवारणीपूर्वी औषधावरील माहिती वाचा व स्थानिक कृषी केंद्राचा सल्ला घ्या.',
    helpfulTip: 'उपयुक्त सल्ला',
    listen: 'सल्ला आवाजात ऐका',
    stopListen: 'आवाज थांबवा',
    chatHistory: 'पुढील संभाषण',
    farmer: 'तुम्ही',
    assistant: 'शेतीमित्र',
    archiveWarning: 'जतन केलेला फोटो किंवा संभाषण ब्राउझर स्टोरेजमधून लोड होऊ शकले नाही.',
    advisoryAssistant: 'शेतीमित्र',
    askVoice: 'आवाज सहाय्यकाला विचारा',
    predictions: 'शीर्ष 3 अंदाज',
    followUpTitle: 'या निकालाबद्दल विचारा',
    followUpPlaceholder: 'या निकालाबद्दल प्रश्न लिहा...',
    followUpSend: 'पाठवा',
    followUpThinking: 'उत्तर शोधत आहे...',
    followUpOffline: 'ऑफलाइन शेती मार्गदर्शकाकडून उत्तर; माहिती मर्यादित असू शकते.',
    followUpError: 'उत्तर मिळाले नाही. कृपया पुन्हा प्रयत्न करा.',
    followUpRetry: 'पुन्हा प्रयत्न करा',
    chatSignIn: 'या तपासणीबद्दल प्रश्न विचारण्यासाठी साइन इन करा.',
    chatNotSaved: 'ही तपासणी तुमच्या खात्यात जतन नाही, त्यामुळे तिची चॅट उपलब्ध नाही.',
    chatNeedsOwnedScan: 'ही तपासणी तुमच्या खात्यातून केलेली नाही. रोगावरील चॅटसाठी साइन इन करून पुन्हा तपासणी करा.',
    signIn: 'साइन इन',
    historySaving: 'ही तपासणी आणि चॅट इतिहासात जतन होत आहे...',
    historySaved: 'ही तपासणी आणि चॅट इतिहासात जतन झाली आहे.',
    historySaveError: 'संभाषण जतन झाले नाही. ब्राउझर स्टोरेज तपासून पुन्हा प्रयत्न करा.',
    diseaseTitle: 'रोग',
    solutionTitle: 'उपाय',
    effectTitle: 'पिकावरील परिणाम',
    resultIntro: (name, score) => `मॉडेलनुसार ${name} असू शकतो; गुण ${score}% आहेत, ही कॅलिब्रेटेड शक्यता नाही.`,
    uncertainIntro: (score) => `हा निकाल अनिश्चित आहे (मॉडेल गुण ${score}%, कॅलिब्रेटेड नाहीत).`,
    uncertainEffect: 'रोग निश्चित होईपर्यंत पिकावरील परिणाम सांगता येत नाही.',
    noAdvisory: 'या निकालासाठी सल्ला उपलब्ध नाही. कृपया स्थानिक कृषी तज्ज्ञांचा सल्ला घ्या.',
    safety: 'हा मॉडेलचा अंदाज आहे, निश्चित निदान नाही. गुण कॅलिब्रेटेड शक्यता नाहीत; कृषी तज्ज्ञांकडून खात्री करा.',
  },
  hi: {
    backToScan: 'दूसरी पत्ती जांचें',
    viewHistory: 'इतिहास देखें',
    loadingTitle: 'रिपोर्ट लोड हो रही है...',
    notFoundTitle: 'कोई रिपोर्ट चुनी नहीं गई',
    notFoundDesc: 'रोग की जानकारी देखने के लिए पहले पत्ती की फोटो जांचें।',
    sampleBadge: 'नमूना डेमो डेटा',
    healthyBadge: 'स्वस्थ पत्ती',
    uncertainBadge: 'अनिश्चित परिणाम',
    unsupportedBadge: 'समर्थित नहीं',
    confirmedBadge: 'मॉडल का सुझाव',
    matchLabel: (pct) => `मॉडल स्कोर ${pct}% (कैलिब्रेटेड नहीं)`,
    uncertainHeading: 'फोटो साफ नहीं है — कृपया दिन की रोशनी में दोबारा फोटो लें',
    uncertainText:
      'हम रोग की पक्की पहचान नहीं कर सके। फसल की सुरक्षा के लिए कम भरोसे पर दवा की सलाह नहीं दी जाती। कृपया साफ रोशनी में नजदीक से फोटो लें।',
    unsupportedText: 'मॉडल का परिणाम समर्थित गाइड के किसी विशेष रोग की पहचान नहीं करता। यह निदान नहीं है।',
    simpleSummary: 'आसान शब्दों में जानकारी',
    symptoms: 'पत्ती पर लक्षण',
    careSteps: 'फसल की देखभाल कैसे करें',
    sprayGuide: 'उपचार व छिड़काव की सलाह',
    sprayWarning: 'छिड़काव से पहले दवा का लेबल पढ़ें और कृषि केंद्र से सलाह लें।',
    helpfulTip: 'किसान सलाह',
    listen: 'सलाह बोलकर सुनें',
    stopListen: 'आवाज रोकें',
    chatHistory: 'आगे की बातचीत',
    farmer: 'आप',
    assistant: 'शेतीमित्र',
    archiveWarning: 'सहेजी गई फोटो या बातचीत ब्राउज़र स्टोरेज से लोड नहीं हो सकी।',
    advisoryAssistant: 'शेतीमित्र',
    askVoice: 'वॉइस असिस्टेंट से पूछें',
    predictions: 'शीर्ष 3 अनुमान',
    followUpTitle: 'इस परिणाम के बारे में पूछें',
    followUpPlaceholder: 'इस परिणाम के बारे में सवाल लिखें...',
    followUpSend: 'भेजें',
    followUpThinking: 'जवाब तैयार हो रहा है...',
    followUpOffline: 'ऑफ़लाइन खेती गाइड से जवाब; जानकारी सीमित हो सकती है।',
    followUpError: 'जवाब नहीं मिल सका। कृपया फिर से कोशिश करें।',
    followUpRetry: 'फिर कोशिश करें',
    chatSignIn: 'इस स्कैन के बारे में पूछने के लिए साइन इन करें।',
    chatNotSaved: 'यह स्कैन आपके खाते में सहेजा नहीं गया है, इसलिए इसकी चैट उपलब्ध नहीं है।',
    chatNeedsOwnedScan: 'यह स्कैन आपके खाते से नहीं बनाया गया था। बीमारी की चैट के लिए साइन इन करके फिर से स्कैन करें।',
    signIn: 'साइन इन',
    historySaving: 'यह जांच और चैट इतिहास में सहेजी जा रही है...',
    historySaved: 'यह जांच और चैट इतिहास में सहेजी गई है।',
    historySaveError: 'बातचीत सहेजी नहीं जा सकी। ब्राउज़र स्टोरेज जांचें और फिर कोशिश करें।',
    diseaseTitle: 'रोग',
    solutionTitle: 'उपाय',
    effectTitle: 'फसल पर प्रभाव',
    resultIntro: (name, score) => `मॉडल के अनुसार ${name} हो सकता है; इसका स्कोर ${score}% है, यह कैलिब्रेटेड संभावना नहीं है।`,
    uncertainIntro: (score) => `यह परिणाम अनिश्चित है (मॉडल स्कोर ${score}%, कैलिब्रेटेड नहीं)।`,
    uncertainEffect: 'रोग की पुष्टि होने तक फसल पर प्रभाव नहीं बताया जा सकता।',
    noAdvisory: 'इस परिणाम के लिए सलाह उपलब्ध नहीं है। कृपया स्थानीय कृषि विशेषज्ञ से संपर्क करें।',
    safety: 'यह मॉडल का सुझाव है, पक्का निदान नहीं। स्कोर कैलिब्रेटेड संभावना नहीं है; कृषि विशेषज्ञ से पुष्टि करें।',
  },
}

function getHistoryChatSections(result, copy) {
  const isUncertain = result.status === 'uncertain'
    || result.status === 'unsupported'
    || result.confidence < (result.confidenceThreshold ?? 65)
  const solutionParts = [result.culturalControl, result.proTip].filter(Boolean)

  return [
    {
      title: copy.diseaseTitle,
      text: result.status === 'unsupported'
        ? copy.unsupportedText
        : isUncertain
        ? copy.uncertainIntro(result.confidence ?? 0)
        : copy.resultIntro(result.diseaseName, result.confidence ?? 0),
    },
    {
      title: copy.solutionTitle,
      text: isUncertain
        ? copy.uncertainText
        : solutionParts.join(' ') || copy.noAdvisory,
    },
    {
      title: copy.effectTitle,
      text: isUncertain
        ? copy.uncertainEffect
        : result.symptoms || result.simpleSummary || copy.noAdvisory,
    },
  ]
}

function HistoryScanChat({ result, copy, language, isSpeaking, onToggleSpeak }) {
  const { isAuthenticated } = useAuth()
  const [messages, setMessages] = useState(() => result.conversation || [])
  const [question, setQuestion] = useState('')
  const [isBusy, setIsBusy] = useState(false)
  const [error, setError] = useState('')
  const [saveStatus, setSaveStatus] = useState('')
  const logEndRef = useRef(null)
  const messageIdRef = useRef(0)
  const isUncertain = result.status === 'uncertain'
    || result.status === 'unsupported'
    || result.confidence < (result.confidenceThreshold ?? 65)
  const sections = getHistoryChatSections(result, copy)

  useEffect(() => {
    let active = true
    setMessages(result.conversation || [])
    setQuestion('')
    setError('')
    setSaveStatus('')
    if (isAuthenticated && result.scanId && result.persisted && result.chatAvailable) {
      apiGetDetectionChat(result.scanId)
        .then((response) => {
          if (!active) return
          setMessages((response?.data?.messages || []).map((message) => ({
            id: message._id || `${message.sender}-${message.createdAt}`,
            sender: message.sender,
            text: message.text,
          })))
        })
        .catch((requestError) => {
          if (active) setError(requestError.message || copy.followUpError)
        })
    }
    return () => {
      active = false
    }
  }, [copy.followUpError, isAuthenticated, result.conversation, result.id, result.persisted, result.scanId])

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ block: 'end', behavior: 'smooth' })
  }, [messages, isBusy])

  const persistConversation = async (conversation) => {
    setSaveStatus('saving')
    try {
      await saveScanArchive(result, { conversation })
      setSaveStatus('saved')
    } catch {
      setSaveStatus('error')
    }
  }

  const sendFollowUpQuestion = async (event) => {
    event?.preventDefault()
    const text = question.trim()
    if (!text || isBusy) return
    if (!isAuthenticated) {
      setError(copy.chatSignIn)
      return
    }
    if (!result.scanId || !result.persisted || !result.chatAvailable) {
      setError(result.persisted ? copy.chatNeedsOwnedScan : copy.chatNotSaved)
      return
    }

    setError('')
    setIsBusy(true)

    try {
      const response = await apiPostDetectionChat(result.scanId, text, language)
      if (!response?.data?.reply) throw new Error(copy.followUpError)
      const completedConversation = (response.data.messages || []).map((message) => ({
        id: message._id || `${message.sender}-${++messageIdRef.current}`,
        sender: message.sender,
        text: message.text,
      }))
      setMessages(completedConversation)
      setQuestion('')
      await persistConversation(completedConversation)
    } catch (requestError) {
      setError(requestError.message || copy.followUpError)
    } finally {
      setIsBusy(false)
    }
  }

  return (
    <>
      <section className="scan-result-content">
        <div className="scan-result-photo-column">
          <div className="scan-result-image">
            {result.imageUrl ? (
              <img src={result.imageUrl} alt={result.diseaseName} />
            ) : (
              <Icon name="leaf" size={48} />
            )}
          </div>
          <div className="scan-result-photo-actions">
            <Link to="/history" className="scan-button scan-button-light">
              <Icon name="history" size={15} />{copy.viewHistory}
            </Link>
            <Link to="/scan" className="scan-button scan-button-green">
              <Icon name="camera" size={15} />{copy.backToScan}
            </Link>
          </div>
          <div className="sm-card">
            <span className="sm-badge sm-badge-green">{result.cropType}</span>
            <h2 className="mt-2 text-lg font-bold text-[#26352B]">{result.diseaseName}</h2>
            <p className="mt-1 text-sm text-[#56695D]">{copy.matchLabel(result.confidence ?? 0)}</p>
          </div>
        </div>

        <section className="scan-result-chat-panel" aria-label={copy.followUpTitle}>
          <div className="scan-result-chat-header">
            <div className="scan-result-chat-heading">
              <span className="dashboard-panel-icon"><Icon name="sparkles" size={16} /></span>
              <div>
                <h3>{copy.followUpTitle}</h3>
                <p>{result.diseaseName} · {copy.matchLabel(result.confidence ?? 0)}</p>
              </div>
            </div>
            {window.speechSynthesis && (
              <button
                type="button"
                className="scan-button scan-button-light scan-chat-listen-button"
                onClick={onToggleSpeak}
              >
                <Icon name={isSpeaking ? 'pause' : 'volume'} size={15} />
                {isSpeaking ? copy.stopListen : copy.listen}
              </button>
            )}
          </div>

          <div className="scan-followup-log scan-result-chat-log" role="log" aria-live="polite">
            <article className={`scan-followup-message scan-result-diagnosis${isUncertain ? ' is-uncertain' : ''}`}>
              <strong>{copy.advisoryAssistant}</strong>
              <div className="scan-advisory-sections">
                {sections.map((section) => (
                  <div className="scan-advisory-section" key={section.title}>
                    <strong>{section.title}</strong>
                    <p>{section.text}</p>
                  </div>
                ))}
              </div>
              {(result.predictions || []).length > 1 && (
                <div className="scan-result-chat-predictions">
                  <strong>{copy.predictions}</strong>
                  <p>{result.predictions.map(({ name, score }) => `${name} (${score}%)`).join(' · ')}</p>
                </div>
              )}
              <div className="scan-result-chat-safety">
                <Icon name="info" size={14} />
                <p>{copy.safety}</p>
              </div>
            </article>
            {messages.map((message, index) => (
              <div
                className={`scan-followup-message${message.sender === 'user' ? ' is-user' : ''}`}
                key={message.id || `${message.sender}-${index}`}
              >
                <p>{message.text}</p>
                {message.isOffline && <small>{copy.followUpOffline}</small>}
              </div>
            ))}
            {isBusy && <p className="scan-followup-thinking">{copy.followUpThinking}</p>}
            <div ref={logEndRef} />
          </div>

          {error && <p className="scan-followup-error" role="alert">{error}</p>}
          {error && question.trim() && (
            <button
              type="button"
              className="scan-button scan-button-light"
              onClick={sendFollowUpQuestion}
              disabled={isBusy}
            >
              {copy.followUpRetry}
            </button>
          )}
          {result.scanId && !isAuthenticated && (
            <p className="scan-followup-error">
              {copy.chatSignIn} <Link to="/auth">{copy.signIn}</Link>
            </p>
          )}
          {result.scanId && isAuthenticated && !result.persisted && (
            <p className="scan-followup-error" role="alert">{copy.chatNotSaved}</p>
          )}
          {result.scanId && isAuthenticated && result.persisted && !result.chatAvailable && (
            <p className="scan-followup-error" role="alert">{copy.chatNeedsOwnedScan}</p>
          )}
          {saveStatus && (
            <p
              className={saveStatus === 'error' ? 'scan-followup-error' : 'scan-followup-saved'}
              role={saveStatus === 'error' ? 'alert' : 'status'}
            >
              {saveStatus === 'saving'
                ? copy.historySaving
                : saveStatus === 'saved'
                ? copy.historySaved
                : copy.historySaveError}
            </p>
          )}
          {result.archiveLoadError && <p className="scan-followup-error" role="alert">{copy.archiveWarning}</p>}

          <form className="scan-followup-form" onSubmit={sendFollowUpQuestion}>
            <textarea
              aria-label={copy.followUpPlaceholder}
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              placeholder={copy.followUpPlaceholder}
              rows={2}
              maxLength={500}
              disabled={isBusy || !isAuthenticated || !result.scanId || !result.persisted || !result.chatAvailable}
            />
            <button type="submit" className="scan-button scan-button-green" disabled={isBusy || !question.trim() || !isAuthenticated || !result.scanId || !result.persisted || !result.chatAvailable}>
              {copy.followUpSend}<Icon name="arrow" size={15} />
            </button>
            <Link
              to="/assistant"
              state={{ scanId: result.scanId, result }}
              className="scan-button scan-button-purple scan-chat-mic-button"
              aria-label={copy.askVoice}
              title={copy.askVoice}
            >
              <Icon name="mic" size={16} />
            </Link>
          </form>
        </section>
      </section>
    </>
  )
}

export default function ResultPage() {
  const { id } = useParams()
  const location = useLocation()
  const { language } = useLanguage()
  const copy = COPY[language] || COPY.en

  const [result, setResult] = useState(() => location.state?.result || null)
  const [loading, setLoading] = useState(!location.state?.result)
  const [isSpeaking, setIsSpeaking] = useState(false)

  useEffect(() => {
    let active = true
    const initialResult = location.state?.result
    if (initialResult) {
      setResult(initialResult)
      setLoading(false)
      if (!id) {
        return () => {
          active = false
          if (window.speechSynthesis) window.speechSynthesis.cancel()
        }
      }
    } else {
      setLoading(true)
    }

    fetchDiagnosisById(id)
      .then((found) => {
        if (!active) return
        setResult(found || initialResult || getLastResult())
      })
      .catch(() => {
        if (active) setResult(initialResult || getLastResult())
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
      if (window.speechSynthesis) window.speechSynthesis.cancel()
    }
  }, [id, location.state])

  const toggleSpeak = () => {
    if (!window.speechSynthesis || !result) return
    if (isSpeaking) {
      window.speechSynthesis.cancel()
      setIsSpeaking(false)
      return
    }

    const parts = [result.diseaseName]
    if (result.status === 'uncertain' || result.status === 'unsupported') {
      parts.push(copy.uncertainText)
    } else {
      if (result.symptoms) parts.push(`${copy.symptoms}: ${result.symptoms}`)
      if (result.culturalControl) parts.push(`${copy.careSteps}: ${result.culturalControl}`)
    }

    const utterance = new SpeechSynthesisUtterance(parts.join('. '))
    utterance.lang = language === 'mr' ? 'mr-IN' : language === 'hi' ? 'hi-IN' : 'en-IN'
    const ratePref = localStorage.getItem('shetimitra-speech-rate')
    utterance.rate = ratePref === 'slow' ? 0.8 : ratePref === 'fast' ? 1.15 : 0.95
    utterance.onstart = () => setIsSpeaking(true)
    utterance.onend = () => setIsSpeaking(false)
    utterance.onerror = () => setIsSpeaking(false)
    window.speechSynthesis.speak(utterance)
  }

  if (loading) {
    return <StatusPanel type="loading" title={copy.loadingTitle} />
  }

  if (!result) {
    return (
      <StatusPanel
        type="empty"
        title={copy.notFoundTitle}
        description={copy.notFoundDesc}
        action={
          <Link to="/scan" className="sm-btn-primary">
            <Icon name="camera" size={18} />
            <span>{copy.backToScan}</span>
          </Link>
        }
      />
    )
  }

  const isUncertain = result.status === 'uncertain'
    || result.status === 'unsupported'
    || result.confidence < (result.confidenceThreshold ?? 65)
  const isHealthy = result.status === 'healthy' && !isUncertain

  if (Array.isArray(result.conversation) || result.scanId) {
    return (
      <div className="sm-page">
        <HistoryScanChat
          key={result.id}
          result={result}
          copy={copy}
          language={language}
          isSpeaking={isSpeaking}
          onToggleSpeak={toggleSpeak}
        />
      </div>
    )
  }

  return (
    <div className="sm-page">
      {/* Top Result Summary Card */}
      <section className="sm-card overflow-hidden p-0">
        <div className="grid grid-cols-1 md:grid-cols-12">
          {/* Uploaded Leaf Image */}
          <div className="bg-[#EEF5EF] md:col-span-5">
            {result.imageUrl ? (
              <img
                src={result.imageUrl}
                alt={result.diseaseName}
                className="h-64 w-full object-cover md:h-full md:min-h-[280px]"
              />
            ) : (
              <div className="flex h-64 items-center justify-center text-[#246B3C]">
                <Icon name="leaf" size={48} />
              </div>
            )}
          </div>

          {/* Prediction Header */}
          <div className="flex flex-col justify-between gap-4 p-5 sm:p-6 md:col-span-7">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="sm-badge sm-badge-green">{result.cropType}</span>
                <span
                  className={`sm-badge ${
                    isHealthy ? 'sm-badge-green' : isUncertain ? 'sm-badge-warn' : 'sm-badge-danger'
                  }`}
                >
                  {isHealthy
                    ? copy.healthyBadge
                    : result.status === 'unsupported'
                    ? copy.unsupportedBadge
                    : isUncertain
                    ? copy.uncertainBadge
                    : copy.confirmedBadge}
                </span>
                {result.isMockData && <span className="sm-badge sm-badge-mock">{copy.sampleBadge}</span>}
              </div>

              <h1 className="mt-3 text-2xl font-bold leading-snug text-[#26352B]">
                {result.diseaseName}
              </h1>
              {result.scientificName && (
                <p className="mt-0.5 text-sm italic text-[#56695D]">{result.scientificName}</p>
              )}

              {/* Confidence Indicator */}
              <div className="mt-4 rounded-xl bg-[#F8FBF8] p-3.5 border border-[#DCE6DE]">
                <div className="flex items-center justify-between text-sm font-semibold text-[#26352B]">
                  <span>{copy.matchLabel(result.confidence)}</span>
                </div>
                <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-[#DCE6DE]">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${Math.min(100, Math.max(0, result.confidence || 0))}%`,
                      backgroundColor: isUncertain ? '#C47B1B' : '#246B3C',
                    }}
                  />
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              {window.speechSynthesis && (
                <button type="button" onClick={toggleSpeak} className="sm-btn-secondary">
                  <Icon name={isSpeaking ? 'pause' : 'volume'} size={18} />
                  <span>{isSpeaking ? copy.stopListen : copy.listen}</span>
                </button>
              )}
              <Link to="/scan" className="sm-btn-primary">
                <Icon name="camera" size={18} />
                <span>{copy.backToScan}</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Plain-language guidance */}
      {isUncertain ? (
        <section
          role="alert"
          className="rounded-2xl border border-[#F2D7A0] bg-[#FEF7EA] p-5 text-[#26352B]"
        >
          <div className="flex items-start gap-3">
            <Icon name="alertTriangle" size={22} className="mt-0.5 shrink-0 text-[#8A510E]" />
            <div>
              <h2 className="text-base font-bold text-[#8A510E]">{copy.uncertainHeading}</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[#26352B]">
                {result.status === 'unsupported' ? copy.unsupportedText : copy.uncertainText}
              </p>
            </div>
          </div>
        </section>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {result.simpleSummary && result.simpleSummary !== result.symptoms && (
            <section className="sm-card md:col-span-2">
              <h2 className="mb-2 flex items-center gap-2 text-base font-bold text-[#26352B]">
                <Icon name="info" size={18} className="text-[#246B3C]" />
                <span>{copy.simpleSummary}</span>
              </h2>
              <p className="text-sm leading-relaxed text-[#26352B]">{result.simpleSummary}</p>
            </section>
          )}

          {result.symptoms && (
            <section className="sm-card">
              <h2 className="mb-2 flex items-center gap-2 text-base font-bold text-[#26352B]">
                <Icon name="search" size={18} className="text-[#246B3C]" />
                <span>{copy.symptoms}</span>
              </h2>
              <p className="text-sm leading-relaxed text-[#26352B]">{result.symptoms}</p>
            </section>
          )}

          {result.culturalControl && (
            <section className="sm-card">
              <h2 className="mb-2 flex items-center gap-2 text-base font-bold text-[#26352B]">
                <Icon name="sprout" size={18} className="text-[#246B3C]" />
                <span>{copy.careSteps}</span>
              </h2>
              <p className="text-sm leading-relaxed text-[#26352B]">{result.culturalControl}</p>
            </section>
          )}

          {result.proTip && (
            <section className="sm-card-tinted md:col-span-2">
              <h2 className="mb-1.5 flex items-center gap-2 text-sm font-bold text-[#246B3C]">
                <Icon name="leaf" size={17} />
                <span>{copy.helpfulTip}</span>
              </h2>
              <p className="text-sm leading-relaxed text-[#26352B]">{result.proTip}</p>
            </section>
          )}
        </div>
      )}

      {result.archiveLoadError && (
        <p role="alert" className="rounded-xl border border-[#F2D7A0] bg-[#FEF7EA] px-4 py-3 text-sm text-[#8A510E]">
          {copy.archiveWarning}
        </p>
      )}

      {Array.isArray(result.conversation) && result.conversation.length > 0 && (
        <section className="sm-card">
          <h2 className="mb-3 text-base font-bold text-[#26352B]">{copy.chatHistory}</h2>
          <div className="space-y-3">
            {result.conversation.map((message, index) => (
              <article
                key={message.id || `${message.sender}-${index}`}
                className={`rounded-xl px-4 py-3 ${
                  message.sender === 'user'
                    ? 'ml-6 bg-[#EEF5EF]'
                    : 'mr-6 border border-[#DCE6DE] bg-white'
                }`}
              >
                <strong className="text-xs text-[#56695D]">
                  {message.sender === 'user' ? copy.farmer : copy.assistant}
                </strong>
                <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-relaxed text-[#26352B]">
                  {message.text}
                </p>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Bottom Navigation Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <Link to="/history" className="sm-btn-outline">
          <Icon name="history" size={18} />
          <span>{copy.viewHistory}</span>
        </Link>
        <Link to="/scan" className="sm-btn-primary">
          <Icon name="camera" size={18} />
          <span>{copy.backToScan}</span>
        </Link>
      </div>
    </div>
  )
}
