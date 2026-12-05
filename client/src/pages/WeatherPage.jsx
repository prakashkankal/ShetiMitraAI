import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Icon } from '../components/Icons.jsx'
import StatusPanel from '../components/StatusPanel.jsx'
import { useLanguage } from '../i18n.jsx'
import { saveLocalFarmProfile, getLocalFarmProfile } from '../services/authService.js'
import {
  DEV_MOCK_WEATHER,
  buildDevMockRainForecast,
  buildTomatoAdvisory,
  fetchWeatherReport,
} from '../services/weatherService.js'

const COPY = {
  en: {
    title: 'Weather & Tomato Advisory',
    subtitle: 'Check temperature, humidity, rain outlook, and care tips for tomato crops.',
    locationLabel: 'Location',
    changeLocation: 'Change',
    saveLocation: 'Update',
    loadingTitle: 'Checking weather...',
    unavailableTitle: 'Live weather is unavailable',
    unavailableDesc:
      'The weather service is not configured or could not be reached right now.',
    retry: 'Try Again',
    previewSample: 'Show Sample Weather Preview',
    mockWeatherBadge: 'Sample Development Data (Weather API unavailable)',
    currentHeading: 'Current Weather',
    temperature: 'Temperature',
    humidity: 'Humidity',
    rainfall: 'Rainfall',
    feelsLike: 'Feels Like',
    wind: 'Wind Speed',
    rainForecastTitle: 'Rain Forecast (Next 5 Days)',
    forecastMockNote: 'Sample forecast preview — live API provides current conditions only',
    rainChance: 'Rain',
    advisoryTitle: 'Tomato Crop Advisory',
    riskLabel: (level) => `${level} Blight Risk`,
    checkLeafBtn: 'Check Tomato Leaf',
  },
  mr: {
    title: 'हवामान व टोमॅटो सल्ला',
    subtitle: 'तापमान, आर्द्रता, पावसाचा अंदाज आणि टोमॅटो पिकाची काळजी पहा.',
    locationLabel: 'ठिकाण',
    changeLocation: 'बदला',
    saveLocation: 'अपडेट करा',
    loadingTitle: 'हवामान तपासत आहे...',
    unavailableTitle: 'थेट हवामान माहिती उपलब्ध नाही',
    unavailableDesc: 'सध्या हवामान सेवा सर्व्हरशी जोडलेली नाही किंवा उपलब्ध नाही.',
    retry: 'पुन्हा प्रयत्न करा',
    previewSample: 'नमुना हवामान पहा (डेमो)',
    mockWeatherBadge: 'नमुना डेमो डेटा (थेट हवामान सेवा उपलब्ध नाही)',
    currentHeading: 'सध्याचे हवामान',
    temperature: 'तापमान',
    humidity: 'आर्द्रता',
    rainfall: 'पाऊस',
    feelsLike: 'जाणवणारे तापमान',
    wind: 'वाऱ्याचा वेग',
    rainForecastTitle: 'पावसाचा अंदाज (पुढील ५ दिवस)',
    forecastMockNote: 'नमुना अंदाज — थेट API केवळ सध्याचे हवामान देते',
    rainChance: 'पाऊस',
    advisoryTitle: 'टोमॅटो पीक सल्ला',
    riskLabel: (level) => `करपा धोका: ${level}`,
    checkLeafBtn: 'टोमॅटोचे पान तपासा',
  },
  hi: {
    title: 'मौसम व टमाटर सलाह',
    subtitle: 'तापमान, नमी, बारिश का अनुमान और टमाटर की फसल के लिए सलाह देखें।',
    locationLabel: 'स्थान',
    changeLocation: 'बदलें',
    saveLocation: 'अपडेट करें',
    loadingTitle: 'मौसम जानकारी लोड हो रही है...',
    unavailableTitle: 'लाइव मौसम उपलब्ध नहीं है',
    unavailableDesc: 'मौसम सेवा अभी कॉन्फ़िगर नहीं है या सर्वर से जुड़ नहीं पा रही है।',
    retry: 'फिर कोशिश करें',
    previewSample: 'नमूना मौसम देखें (डेमो)',
    mockWeatherBadge: 'नमूना डेमो डेटा (लाइव मौसम सेवा उपलब्ध नहीं)',
    currentHeading: 'वर्तमान मौसम',
    temperature: 'तापमान',
    humidity: 'नमी',
    rainfall: 'बारिश',
    feelsLike: 'महसूस तापमान',
    wind: 'हवा की गति',
    rainForecastTitle: 'बारिश का अनुमान (अगले 5 दिन)',
    forecastMockNote: 'नमूना पूर्वानुमान — लाइव API केवल वर्तमान मौसम देता है',
    rainChance: 'बारिश',
    advisoryTitle: 'टमाटर फसल सलाह',
    riskLabel: (level) => `झुलसा खतरा: ${level}`,
    checkLeafBtn: 'टमाटर की पत्ती जांचें',
  },
}

export default function WeatherPage() {
  const { language } = useLanguage()
  const copy = COPY[language] || COPY.en

  const [location, setLocation] = useState(() => getLocalFarmProfile().district || 'Pune')
  const [editing, setEditing] = useState(false)
  const [locationInput, setLocationInput] = useState(location)
  const [loading, setLoading] = useState(true)
  const [weather, setWeather] = useState(null)
  const [forecast, setForecast] = useState([])
  const [unavailable, setUnavailable] = useState(false)

  const loadWeather = useCallback(async (loc) => {
    setLoading(true)
    setUnavailable(false)
    const res = await fetchWeatherReport(loc)
    if (res.available && res.weather) {
      setWeather(res.weather)
      setForecast(res.forecast || [])
      setUnavailable(false)
    } else {
      setWeather(null)
      setForecast([])
      setUnavailable(true)
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    loadWeather(location)
  }, [location, loadWeather])

  const handleLocationSubmit = (e) => {
    e.preventDefault()
    const next = locationInput.trim()
    if (!next) return
    setLocation(next)
    const currentPrefs = getLocalFarmProfile()
    saveLocalFarmProfile({ ...currentPrefs, district: next })
    setEditing(false)
  }

  const handleUseSamplePreview = () => {
    const sample = { ...DEV_MOCK_WEATHER, location: `${location} (Sample)` }
    setWeather(sample)
    setForecast(buildDevMockRainForecast(sample))
    setUnavailable(false)
  }

  const advisory = weather ? buildTomatoAdvisory(weather, language) : null

  return (
    <div className="sm-page">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="sm-page-header">
          <h1 className="sm-page-title">{copy.title}</h1>
          <p className="sm-page-subtitle">{copy.subtitle}</p>
        </div>

        {/* Location Picker */}
        <div className="flex items-center gap-2 rounded-xl border border-[#DCE6DE] bg-white px-3 py-2">
          <Icon name="mapPin" size={18} className="shrink-0 text-[#246B3C]" />
          {editing ? (
            <form onSubmit={handleLocationSubmit} className="flex items-center gap-2">
              <input
                type="text"
                value={locationInput}
                onChange={(e) => setLocationInput(e.target.value)}
                aria-label={copy.locationLabel}
                className="w-32 rounded-lg border border-[#DCE6DE] px-2.5 py-1 text-sm text-[#26352B] outline-none focus:border-[#246B3C]"
                autoFocus
              />
              <button
                type="submit"
                className="rounded-lg bg-[#246B3C] px-3 py-1 text-xs font-semibold text-white"
              >
                {copy.saveLocation}
              </button>
            </form>
          ) : (
            <>
              <span className="text-sm font-bold text-[#26352B]">
                {weather?.location || location}
              </span>
              <button
                type="button"
                onClick={() => {
                  setLocationInput(location)
                  setEditing(true)
                }}
                className="rounded-lg bg-[#EEF5EF] px-2.5 py-1 text-xs font-semibold text-[#246B3C]"
              >
                {copy.changeLocation}
              </button>
            </>
          )}
        </div>
      </header>

      {loading ? (
        <StatusPanel type="loading" title={copy.loadingTitle} />
      ) : unavailable || !weather ? (
        <StatusPanel
          type="unavailable"
          title={copy.unavailableTitle}
          description={copy.unavailableDesc}
          action={
            <div className="flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => loadWeather(location)}
                className="sm-btn-primary"
              >
                <Icon name="refresh" size={17} />
                <span>{copy.retry}</span>
              </button>
              <button
                type="button"
                onClick={handleUseSamplePreview}
                className="sm-btn-secondary"
              >
                <span>{copy.previewSample}</span>
              </button>
            </div>
          }
        />
      ) : (
        <>
          {weather.isMockData && (
            <div className="flex items-center gap-2 rounded-xl border border-dashed border-[#B9C8BD] bg-white px-4 py-2.5 text-xs font-semibold text-[#56695D]">
              <Icon name="info" size={16} />
              <span>{copy.mockWeatherBadge}</span>
            </div>
          )}

          {/* Current Weather + Temperature & Humidity */}
          <section className="sm-card" aria-label={copy.currentHeading}>
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#EEF5EF] text-[#246B3C]">
                  <Icon name="weather" size={34} />
                </div>
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wide text-[#56695D]">
                    {copy.currentHeading}
                  </span>
                  <div className="text-4xl font-bold text-[#26352B]">{weather.temperature}°C</div>
                  <p className="text-sm capitalize text-[#56695D]">{weather.condition}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-xl bg-[#F8FBF8] border border-[#DCE6DE] p-3">
                  <span className="flex items-center gap-1.5 text-xs text-[#56695D]">
                    <Icon name="droplet" size={14} className="text-[#246B3C]" />
                    {copy.humidity}
                  </span>
                  <strong className="mt-1 block text-lg font-bold text-[#26352B]">
                    {weather.humidity}%
                  </strong>
                </div>

                <div className="rounded-xl bg-[#F8FBF8] border border-[#DCE6DE] p-3">
                  <span className="flex items-center gap-1.5 text-xs text-[#56695D]">
                    <Icon name="weather" size={14} className="text-[#246B3C]" />
                    {copy.rainfall}
                  </span>
                  <strong className="mt-1 block text-lg font-bold text-[#26352B]">
                    {weather.rainfall} mm
                  </strong>
                </div>

                <div className="rounded-xl bg-[#F8FBF8] border border-[#DCE6DE] p-3">
                  <span className="flex items-center gap-1.5 text-xs text-[#56695D]">
                    <Icon name="sun" size={14} className="text-[#246B3C]" />
                    {copy.feelsLike}
                  </span>
                  <strong className="mt-1 block text-lg font-bold text-[#26352B]">
                    {weather.feelsLike}°C
                  </strong>
                </div>

                <div className="rounded-xl bg-[#F8FBF8] border border-[#DCE6DE] p-3">
                  <span className="flex items-center gap-1.5 text-xs text-[#56695D]">
                    <Icon name="wind" size={14} className="text-[#246B3C]" />
                    {copy.wind}
                  </span>
                  <strong className="mt-1 block text-lg font-bold text-[#26352B]">
                    {weather.windSpeed} km/h
                  </strong>
                </div>
              </div>
            </div>
          </section>

          {/* Rain Forecast */}
          {forecast.length > 0 && (
            <section className="sm-card" aria-label={copy.rainForecastTitle}>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-bold text-[#26352B]">{copy.rainForecastTitle}</h2>
                <span className="sm-badge sm-badge-mock">{copy.forecastMockNote}</span>
              </div>

              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
                {forecast.map((day) => (
                  <div
                    key={day.dateLabel}
                    className="flex flex-col items-center rounded-xl border border-[#DCE6DE] bg-[#F8FBF8] p-3 text-center"
                  >
                    <strong className="text-sm text-[#26352B]">{day.dayLabel}</strong>
                    <span className="text-xs text-[#56695D]">{day.dateLabel}</span>
                    <div className="my-2 text-base font-bold text-[#26352B]">
                      {day.high}° <span className="text-xs font-normal text-[#56695D]">/ {day.low}°</span>
                    </div>
                    <span className="sm-badge sm-badge-green">
                      {copy.rainChance}: {day.rainChance}%
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Relevant Tomato Crop Advisory */}
          {advisory && (
            <section className="sm-card-tinted" aria-label={copy.advisoryTitle}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 text-base font-bold text-[#26352B]">
                  <Icon name="sprout" size={20} className="text-[#246B3C]" />
                  <span>{copy.advisoryTitle}</span>
                </h2>
                <span
                  className={`sm-badge ${
                    advisory.riskLevel === 'High'
                      ? 'sm-badge-danger'
                      : advisory.riskLevel === 'Moderate'
                      ? 'sm-badge-warn'
                      : 'sm-badge-green'
                  }`}
                >
                  {copy.riskLabel(advisory.riskLevel)}
                </span>
              </div>

              <ul className="mt-3 space-y-2 text-sm text-[#26352B]">
                {advisory.tips.map((tip, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <Icon name="check" size={16} className="mt-1 shrink-0 text-[#246B3C]" />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-4">
                <Link to="/scan" className="sm-btn-primary">
                  <Icon name="camera" size={18} />
                  <span>{copy.checkLeafBtn}</span>
                </Link>
              </div>
            </section>
          )}
        </>
      )}
    </div>
  )
}
