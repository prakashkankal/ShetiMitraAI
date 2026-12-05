import { useEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { Icon } from '../components/Icons.jsx'
import StatusPanel from '../components/StatusPanel.jsx'
import { useLanguage } from '../i18n.jsx'
import { fetchDiagnosisById, getLastResult } from '../services/detectionService.js'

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
    confirmedBadge: 'Disease Detected',
    matchLabel: (pct) => `${pct}% match`,
    uncertainHeading: 'Photo is unclear — please retake in daylight',
    uncertainText:
      'We could not confirm the disease reliably. To protect your crop, we do not suggest chemical sprays when confidence is low. Please take a closer, bright photo or ask your local agricultural officer.',
    simpleSummary: 'What this means',
    symptoms: 'Symptoms to look for',
    careSteps: 'How to care for your crop',
    sprayGuide: 'Treatment & spray guidance',
    sprayWarning: 'Always read the product label and check with your local Krishi Kendra before spraying.',
    helpfulTip: 'Farmer tip',
    listen: 'Listen to Advice',
    stopListen: 'Stop Voice',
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
    confirmedBadge: 'रोग आढळला',
    matchLabel: (pct) => `${pct}% जुळणारे`,
    uncertainHeading: 'फोटो स्पष्ट नाही — कृपया उजेडात पुन्हा फोटो घ्या',
    uncertainText:
      'रोगाची खात्रीशीर ओळख होऊ शकली नाही. पिकाच्या सुरक्षिततेसाठी आम्ही कमी खात्री असताना औषध फवारणी सुचवत नाही. कृपया दिवसाच्या उजेडात जवळून स्पष्ट फोटो घ्या.',
    simpleSummary: 'सोप्या भाषेत माहिती',
    symptoms: 'पानावरील लक्षणे',
    careSteps: 'पिकाची काळजी कशी घ्यावी',
    sprayGuide: 'औषध व फवारणी मार्गदर्शन',
    sprayWarning: 'फवारणीपूर्वी औषधावरील माहिती वाचा व स्थानिक कृषी केंद्राचा सल्ला घ्या.',
    helpfulTip: 'उपयुक्त सल्ला',
    listen: 'सल्ला आवाजात ऐका',
    stopListen: 'आवाज थांबवा',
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
    confirmedBadge: 'रोग की पहचान हुई',
    matchLabel: (pct) => `${pct}% मेल`,
    uncertainHeading: 'फोटो साफ नहीं है — कृपया दिन की रोशनी में दोबारा फोटो लें',
    uncertainText:
      'हम रोग की पक्की पहचान नहीं कर सके। फसल की सुरक्षा के लिए कम भरोसे पर दवा की सलाह नहीं दी जाती। कृपया साफ रोशनी में नजदीक से फोटो लें।',
    simpleSummary: 'आसान शब्दों में जानकारी',
    symptoms: 'पत्ती पर लक्षण',
    careSteps: 'फसल की देखभाल कैसे करें',
    sprayGuide: 'उपचार व छिड़काव की सलाह',
    sprayWarning: 'छिड़काव से पहले दवा का लेबल पढ़ें और कृषि केंद्र से सलाह लें।',
    helpfulTip: 'किसान सलाह',
    listen: 'सलाह बोलकर सुनें',
    stopListen: 'आवाज रोकें',
  },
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
    if (location.state?.result) {
      setResult(location.state.result)
      setLoading(false)
      return
    }

    setLoading(true)
    fetchDiagnosisById(id)
      .then((found) => {
        if (!active) return
        setResult(found || getLastResult())
      })
      .catch(() => {
        if (active) setResult(getLastResult())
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
    if (result.status === 'uncertain') {
      parts.push(copy.uncertainText)
    } else {
      if (result.symptoms) parts.push(`${copy.symptoms}: ${result.symptoms}`)
      if (result.culturalControl) parts.push(`${copy.careSteps}: ${result.culturalControl}`)
      if (result.chemicalPrecautions) parts.push(`${copy.sprayGuide}: ${result.chemicalPrecautions}`)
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

  const isUncertain = result.status === 'uncertain' || result.confidence < 65
  const isHealthy = result.status === 'healthy' && !isUncertain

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
              <p className="mt-1.5 text-sm leading-relaxed text-[#26352B]">{copy.uncertainText}</p>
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

          {result.chemicalPrecautions && !isHealthy && (
            <section className="sm-card md:col-span-2">
              <h2 className="mb-2 flex items-center gap-2 text-base font-bold text-[#26352B]">
                <Icon name="shieldCheck" size={18} className="text-[#246B3C]" />
                <span>{copy.sprayGuide}</span>
              </h2>
              <p className="text-sm leading-relaxed text-[#26352B]">{result.chemicalPrecautions}</p>
              <p className="mt-3 rounded-lg bg-[#FEF7EA] px-3 py-2 text-xs font-medium text-[#8A510E]">
                {copy.sprayWarning}
              </p>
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
