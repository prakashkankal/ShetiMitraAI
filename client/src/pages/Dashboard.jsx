import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Icon } from '../components/Icons.jsx'
import { useLanguage } from '../i18n.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { getLocalFarmProfile } from '../services/authService.js'
import { fetchWeatherReport } from '../services/weatherService.js'
import { fetchDiagnosisHistory } from '../services/detectionService.js'

const COPY = {
  en: {
    welcomeNamed: (name) => `Welcome, ${name}`,
    welcomeGuest: 'Welcome, Farmer',
    subtitle: 'Check your crops early and get simple advice in your language.',
    detectTitle: 'Check Your Crop for Disease',
    detectDesc: 'Take or upload a clear photo of a leaf to see what is wrong and how to treat it.',
    detectBtn: 'Detect Crop Disease',
    weatherTitle: 'Today’s Weather',
    viewWeather: 'Full Weather & Tomato Advice',
    humidity: 'Humidity',
    rain: 'Rain',
    weatherUnavailable: 'Live weather is unavailable right now.',
    openWeather: 'Check Weather Page',
    recentTitle: 'Recent Diagnosis',
    viewAllHistory: 'View History',
    noHistory: 'No leaf checks yet.',
    noHistoryDesc: 'Your recent crop checks will appear here.',
    openResult: 'Open Result',
    healthy: 'Healthy',
    uncertain: 'Uncertain',
    detected: 'Detected',
    voiceTitle: 'Ask by Voice',
    voiceDesc: 'Speak or type a farming question',
    guideTitle: 'Crop Disease Guide',
    guideDesc: 'Read common symptoms & care tips',
    loading: 'Loading...',
  },
  mr: {
    welcomeNamed: (name) => `नमस्कार, ${name}`,
    welcomeGuest: 'नमस्कार, शेतकरी मित्र',
    subtitle: 'पिकावरील रोग लवकर ओळखा आणि सोप्या भाषेत उपाय मिळवा.',
    detectTitle: 'पिकाचा रोग तपासा',
    detectDesc: 'पानाचा स्पष्ट फोटो काढा किंवा अपलोड करा आणि रोग व उपाय पहा.',
    detectBtn: 'पीक रोग तपासणी सुरू करा',
    weatherTitle: 'आजचे हवामान',
    viewWeather: 'सविस्तर हवामान व टोमॅटो सल्ला',
    humidity: 'आर्द्रता',
    rain: 'पाऊस',
    weatherUnavailable: 'थेट हवामान माहिती सध्या उपलब्ध नाही.',
    openWeather: 'हवामान पान पहा',
    recentTitle: 'मागील तपासणी',
    viewAllHistory: 'सर्व इतिहास पहा',
    noHistory: 'अद्याप कोणतीही तपासणी नाही.',
    noHistoryDesc: 'तुम्ही तपासलेल्या पानांची माहिती येथे दिसेल.',
    openResult: 'निकाल पहा',
    healthy: 'निरोगी',
    uncertain: 'अनिश्चित',
    detected: 'रोग आढळला',
    voiceTitle: 'आवाजात प्रश्न विचारा',
    voiceDesc: 'शेतीविषयक प्रश्न बोला किंवा लिहा',
    guideTitle: 'पीक रोग माहिती',
    guideDesc: 'रोगांची लक्षणे व घरगुती उपाय वाचा',
    loading: 'लोड होत आहे...',
  },
  hi: {
    welcomeNamed: (name) => `नमस्ते, ${name}`,
    welcomeGuest: 'नमस्ते, किसान साथी',
    subtitle: 'अपनी फसल की समय पर जांच करें और आसान भाषा में सलाह पाएं।',
    detectTitle: 'फसल रोग की जांच करें',
    detectDesc: 'पत्ती की साफ फोटो लें या अपलोड करें और रोग व सही उपचार जानें।',
    detectBtn: 'रोग जांच शुरू करें',
    weatherTitle: 'आज का मौसम',
    viewWeather: 'पूरा मौसम व टमाटर सलाह देखें',
    humidity: 'नमी',
    rain: 'बारिश',
    weatherUnavailable: 'लाइव मौसम जानकारी अभी उपलब्ध नहीं है।',
    openWeather: 'मौसम पेज खोलें',
    recentTitle: 'ताजा जांच',
    viewAllHistory: 'पूरा इतिहास देखें',
    noHistory: 'अभी तक कोई जांच नहीं हुई है।',
    noHistoryDesc: 'आपकी फसल जांच की जानकारी यहां दिखेगी।',
    openResult: 'रिपोर्ट देखें',
    healthy: 'स्वस्थ',
    uncertain: 'अनिश्चित',
    detected: 'रोग मिला',
    voiceTitle: 'बोलकर सवाल पूछें',
    voiceDesc: 'खेती से जुड़ा सवाल बोलें या लिखें',
    guideTitle: 'फसल रोग गाइड',
    guideDesc: 'लक्षण और बचाव के तरीके पढ़ें',
    loading: 'लोड हो रहा है...',
  },
}

export default function Dashboard() {
  const { language } = useLanguage()
  const { user, isAuthenticated } = useAuth()
  const copy = COPY[language] || COPY.en

  const profile = getLocalFarmProfile()
  const displayName = user?.name || profile.farmerName || ''
  const district = profile.district || 'Pune'

  const [weatherState, setWeatherState] = useState({ loading: true, available: false, weather: null })
  const [recentScan, setRecentScan] = useState(null)
  const [historyLoading, setHistoryLoading] = useState(true)

  useEffect(() => {
    let active = true
    fetchWeatherReport(district).then((res) => {
      if (!active) return
      setWeatherState({
        loading: false,
        available: res.available,
        weather: res.weather || null,
      })
    })
    return () => {
      active = false
    }
  }, [district])

  useEffect(() => {
    let active = true
    setHistoryLoading(true)
    fetchDiagnosisHistory({ isAuthenticated })
      .then((res) => {
        if (!active) return
        setRecentScan(res.items?.[0] || null)
      })
      .finally(() => {
        if (active) setHistoryLoading(false)
      })
    return () => {
      active = false
    }
  }, [isAuthenticated])

  const formatDate = (iso) => {
    try {
      return new Date(iso).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
      })
    } catch {
      return ''
    }
  }

  return (
    <div className="sm-page">
      {/* 1. Simple Welcome Section */}
      <header className="sm-page-header">
        <h1 className="sm-page-title">
          {displayName ? copy.welcomeNamed(displayName) : copy.welcomeGuest}
        </h1>
        <p className="sm-page-subtitle">{copy.subtitle}</p>
      </header>

      {/* 2. One Prominent Detect Crop Disease Action */}
      <section
        className="rounded-2xl bg-[#246B3C] p-6 text-white shadow-soft sm:p-7"
        aria-label={copy.detectTitle}
      >
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/15 text-white">
              <Icon name="camera" size={24} />
            </div>
            <div>
              <h2 className="text-xl font-bold leading-snug text-white">{copy.detectTitle}</h2>
              <p className="mt-1 max-w-lg text-sm leading-relaxed text-[#E2F0E5]">
                {copy.detectDesc}
              </p>
            </div>
          </div>

          <Link
            to="/scan"
            className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-base font-bold text-[#246B3C] transition hover:bg-[#EEF5EF]"
          >
            <Icon name="camera" size={20} />
            <span>{copy.detectBtn}</span>
          </Link>
        </div>
      </section>

      {/* 3. Small Weather Summary & Recent Diagnosis Preview */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {/* Weather Summary Card */}
        <section className="sm-card flex flex-col justify-between gap-4" aria-label={copy.weatherTitle}>
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EEF5EF] text-[#246B3C]">
                <Icon name="weather" size={20} />
              </span>
              <div>
                <h2 className="text-base font-bold text-[#26352B]">{copy.weatherTitle}</h2>
                <p className="text-xs text-[#56695D]">{weatherState.weather?.location || district}</p>
              </div>
            </div>
          </div>

          {weatherState.loading ? (
            <div className="py-4 text-sm text-[#56695D]">{copy.loading}</div>
          ) : weatherState.available && weatherState.weather ? (
            <div className="flex items-center justify-between gap-4 rounded-xl bg-[#EEF5EF] p-4">
              <div>
                <div className="text-3xl font-bold text-[#26352B]">
                  {weatherState.weather.temperature}°C
                </div>
                <p className="mt-0.5 text-sm capitalize text-[#56695D]">
                  {weatherState.weather.condition}
                </p>
              </div>
              <div className="flex flex-col gap-1 text-right text-sm text-[#26352B]">
                <span>
                  {copy.humidity}: <strong>{weatherState.weather.humidity}%</strong>
                </span>
                <span>
                  {copy.rain}: <strong>{weatherState.weather.rainfall} mm</strong>
                </span>
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-[#DCE6DE] bg-[#F8FBF8] p-4 text-sm text-[#56695D]">
              {copy.weatherUnavailable}
            </div>
          )}

          <Link
            to="/weather"
            className="inline-flex items-center justify-between text-sm font-semibold text-[#246B3C] hover:underline"
          >
            <span>{weatherState.available ? copy.viewWeather : copy.openWeather}</span>
            <Icon name="arrow" size={16} />
          </Link>
        </section>

        {/* Recent Diagnosis Preview Card */}
        <section className="sm-card flex flex-col justify-between gap-4" aria-label={copy.recentTitle}>
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EEF5EF] text-[#246B3C]">
                <Icon name="history" size={20} />
              </span>
              <h2 className="text-base font-bold text-[#26352B]">{copy.recentTitle}</h2>
            </div>
            <Link to="/history" className="text-xs font-semibold text-[#246B3C] hover:underline">
              {copy.viewAllHistory}
            </Link>
          </div>

          {historyLoading ? (
            <div className="py-4 text-sm text-[#56695D]">{copy.loading}</div>
          ) : recentScan ? (
            <Link
              to={`/result/${recentScan.id}`}
              state={{ result: recentScan }}
              className="flex items-center gap-3.5 rounded-xl border border-[#DCE6DE] bg-[#F8FBF8] p-3 transition hover:border-[#246B3C]"
            >
              {recentScan.imageUrl ? (
                <img
                  src={recentScan.imageUrl}
                  alt={recentScan.diseaseName}
                  className="h-16 w-16 shrink-0 rounded-lg object-cover bg-[#EEF5EF]"
                />
              ) : (
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg bg-[#EEF5EF] text-[#246B3C]">
                  <Icon name="leaf" size={24} />
                </div>
              )}

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span
                    className={`sm-badge ${
                      recentScan.status === 'healthy'
                        ? 'sm-badge-green'
                        : recentScan.status === 'uncertain'
                        ? 'sm-badge-warn'
                        : 'sm-badge-danger'
                    }`}
                  >
                    {recentScan.status === 'healthy'
                      ? copy.healthy
                      : recentScan.status === 'uncertain'
                      ? copy.uncertain
                      : copy.detected}
                  </span>
                  <span className="text-xs text-[#56695D]">{formatDate(recentScan.createdAt)}</span>
                </div>
                <p className="mt-1 truncate text-sm font-bold text-[#26352B]">
                  {recentScan.diseaseName}
                </p>
                <p className="text-xs text-[#56695D]">{recentScan.cropType}</p>
              </div>

              <Icon name="chevronRight" size={18} className="shrink-0 text-[#56695D]" />
            </Link>
          ) : (
            <div className="rounded-xl border border-[#DCE6DE] bg-[#F8FBF8] p-4">
              <p className="text-sm font-semibold text-[#26352B]">{copy.noHistory}</p>
              <p className="mt-0.5 text-xs text-[#56695D]">{copy.noHistoryDesc}</p>
            </div>
          )}

          <Link
            to={recentScan ? `/result/${recentScan.id}` : '/scan'}
            state={recentScan ? { result: recentScan } : undefined}
            className="inline-flex items-center justify-between text-sm font-semibold text-[#246B3C] hover:underline"
          >
            <span>{recentScan ? copy.openResult : copy.detectBtn}</span>
            <Icon name="arrow" size={16} />
          </Link>
        </section>
      </div>

      {/* 4. Minimal Helpful Shortcuts */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Link
          to="/assistant"
          className="sm-card flex items-center gap-3.5 transition hover:border-[#246B3C]"
        >
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EEF5EF] text-[#246B3C]">
            <Icon name="mic" size={20} />
          </span>
          <div className="min-w-0 flex-1">
            <strong className="block text-sm font-bold text-[#26352B]">{copy.voiceTitle}</strong>
            <span className="block text-xs text-[#56695D]">{copy.voiceDesc}</span>
          </div>
          <Icon name="chevronRight" size={18} className="text-[#56695D]" />
        </Link>

        <Link
          to="/guidance"
          className="sm-card flex items-center gap-3.5 transition hover:border-[#246B3C]"
        >
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EEF5EF] text-[#246B3C]">
            <Icon name="book" size={20} />
          </span>
          <div className="min-w-0 flex-1">
            <strong className="block text-sm font-bold text-[#26352B]">{copy.guideTitle}</strong>
            <span className="block text-xs text-[#56695D]">{copy.guideDesc}</span>
          </div>
          <Icon name="chevronRight" size={18} className="text-[#56695D]" />
        </Link>
      </div>
    </div>
  )
}
