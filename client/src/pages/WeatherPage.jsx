import { useCallback, useEffect, useRef, useState } from 'react'
import { Icon } from '../components/Icons.jsx'
import { useLanguage } from '../i18n.jsx'
import { saveLocalFarmProfile, getLocalFarmProfile } from '../services/authService.js'
import { fetchWeatherReport } from '../services/weatherService.js'
import './WeatherPage.css'

const COPY = {
  en: {
    title: 'Weather Dashboard',
    subtitle: 'Current conditions and practical guidance for your farm.',
    locationLabel: 'Location',
    locationRequired: 'Enter a village or city name.',
    changeLocation: 'Change',
    saveLocation: 'Update',
    refreshWeather: 'Refresh weather',
    refreshing: 'Refreshing weather…',
    loadingTitle: 'Checking weather…',
    unavailableTitle: 'Live weather is unavailable',
    unavailableDesc: 'The weather service is not configured or could not be reached right now.',
    liveUnavailableLabel: 'Live conditions unavailable',
    liveUnavailableMessage: 'Weather details will appear here when the live service responds.',
    retry: 'Try Again',
    currentHeading: 'Current conditions',
    feelsLike: 'Feels like',
    updated: 'Updated',
    temperature: 'Temperature',
    minimumTemperature: 'Minimum temperature',
    maximumTemperature: 'Maximum temperature',
    humidity: 'Humidity',
    pressure: 'Atmospheric pressure',
    cloudCoverage: 'Cloud coverage',
    visibility: 'Visibility',
    rainfall: 'Rainfall (last hour)',
    wind: 'Wind',
    noRainfallReported: 'No rainfall reported',
    notAvailable: 'Not available',
    forecastTitle: '5-Day Forecast',
    forecastSubtitle: 'Daily highs, lows and reported rainfall from the live 3-hour forecast.',
    forecastUnavailable: 'Forecast data is currently unavailable for this location.',
    forecastIncomplete: (count) => `Only ${count} forecast day${count === 1 ? '' : 's'} available.`,
    high: 'High',
    low: 'Low',
    rainfallForecast: 'Reported rain',
    forecastHumidity: 'Humidity',
    forecastWind: 'Wind',
    alertTitle: 'Weather alerts',
    alertSubtitle: 'Warnings calculated only when the live OpenWeatherMap forecast detects a relevant condition.',
    alertEmpty: 'No active weather alerts for the current forecast.',
    alertSource: 'Calculated from live API weather data',
    actualSource: 'Current weather and forecast values from OpenWeatherMap',
    cropLabel: 'Crop',
    cropTomato: 'Tomato',
    cropPotato: 'Potato',
    cropCotton: 'Cotton',
    recommendationReason: 'Why',
    recommendationEvidence: 'Weather evidence',
    adviceTitle: 'Weather Advice for Farmers',
    adviceSubtitle: 'Practical reminders based on conditions reported right now.',
    adviceUnavailableSubtitle: 'General reminders only; live weather data is currently unavailable.',
    bestTimeUnavailableSubtitle: 'Activity guidance will update when current weather data is available.',
    irrigation: 'Irrigation',
    fertilizer: 'Fertilizer application',
    spraying: 'Pesticide spraying',
    inspection: 'Crop inspection',
    irrigationRain: 'Rainfall is currently reported. Check soil moisture before adding irrigation.',
    irrigationHeat: 'Use soil moisture as a guide and irrigate during cooler hours if needed.',
    irrigationNormal: 'Check soil moisture and irrigate at the roots as needed.',
    irrigationUnknown: 'Check soil moisture before irrigating; current rainfall data is unavailable.',
    fertilizerRain: 'Avoid applying fertilizer during reported rainfall to reduce runoff.',
    fertilizerHeat: 'Apply only when crop conditions are suitable; follow crop-stage and product guidance.',
    fertilizerNormal: 'Follow crop-stage recommendations and the product label.',
    fertilizerUnknown: 'Check local field conditions and the product label before applying.',
    sprayingRain: 'Avoid spraying during reported rainfall. Wait for suitable dry conditions.',
    sprayingDry: 'No rainfall is reported at this moment. Check wind, leaf dryness, and product directions.',
    sprayingUnknown: 'Rainfall is not currently reported. Check local conditions before spraying.',
    inspectionDamp: 'Inspect leaves for spots after the reported humidity or rainfall.',
    inspectionNormal: 'Inspect leaves regularly for early signs of pests and disease.',
    irrigationUnavailable: 'Check soil moisture before irrigating; live rainfall data is unavailable.',
    fertilizerUnavailable: 'Follow crop-stage guidance and product instructions before applying.',
    sprayingUnavailable: 'Check local weather, wind, and product directions before spraying.',
    inspectionUnavailable: 'Inspect crops regularly for visible changes.',
    bestTimeTitle: 'Best Time for Farming Activities',
    bestTimeSubtitle: 'Guidance reflects current conditions only, not a time-of-day forecast.',
    suitable: 'Suitable',
    caution: 'Caution',
    avoid: 'Avoid',
  },
  mr: {
    title: 'हवामान डॅशबोर्ड',
    subtitle: 'सध्याची परिस्थिती आणि शेतीसाठी उपयुक्त मार्गदर्शन.',
    locationLabel: 'ठिकाण',
    locationRequired: 'गाव किंवा शहराचे नाव भरा.',
    changeLocation: 'बदला',
    saveLocation: 'अपडेट करा',
    refreshWeather: 'हवामान रिफ्रेश करा',
    refreshing: 'हवामान रिफ्रेश होत आहे…',
    loadingTitle: 'हवामान तपासत आहे…',
    unavailableTitle: 'थेट हवामान माहिती उपलब्ध नाही',
    unavailableDesc: 'सध्या हवामान सेवा कॉन्फिगर केलेली नाही किंवा सर्व्हरशी जोडता येत नाही.',
    liveUnavailableLabel: 'थेट हवामान उपलब्ध नाही',
    liveUnavailableMessage: 'थेट हवामान सेवा सुरू झाल्यावर माहिती येथे दिसेल.',
    retry: 'पुन्हा प्रयत्न करा',
    currentHeading: 'सध्याची परिस्थिती',
    feelsLike: 'जाणवणारे तापमान',
    updated: 'अपडेट',
    temperature: 'तापमान',
    humidity: 'आर्द्रता',
    rainfall: 'पाऊस (मागील तास)',
    wind: 'वारा',
    notAvailable: 'उपलब्ध नाही',
    forecastTitle: '५ दिवसांचा अंदाज',
    forecastSubtitle: 'थेट ३ तासांच्या अंदाजावरून दिवसाचे कमाल-किमान तापमान आणि नोंदवलेला पाऊस.',
    forecastUnavailable: 'या ठिकाणासाठी अंदाजाची माहिती सध्या उपलब्ध नाही.',
    forecastIncomplete: (count) => `फक्त ${count} दिवसांचा अंदाज उपलब्ध आहे.`,
    high: 'कमाल',
    low: 'किमान',
    rainfallForecast: 'नोंदवलेला पाऊस',
    adviceTitle: 'शेतकऱ्यांसाठी हवामान सल्ला',
    adviceSubtitle: 'आत्ताच्या नोंदवलेल्या परिस्थितीवर आधारित उपयुक्त सूचना.',
    adviceUnavailableSubtitle: 'फक्त सर्वसाधारण सूचना; सध्या थेट हवामान माहिती उपलब्ध नाही.',
    bestTimeUnavailableSubtitle: 'सध्याची हवामान माहिती मिळाल्यावर कामांसाठीचे मार्गदर्शन अपडेट होईल.',
    irrigation: 'सिंचन',
    fertilizer: 'खताचा वापर',
    spraying: 'कीटकनाशक फवारणी',
    inspection: 'पीक निरीक्षण',
    irrigationRain: 'सध्या पावसाची नोंद आहे. सिंचनापूर्वी जमिनीतील ओलावा तपासा.',
    irrigationHeat: 'गरज असल्यास जमिनीतील ओलावा पाहून थंड वेळेत सिंचन करा.',
    irrigationNormal: 'जमिनीतील ओलावा तपासा आणि गरजेनुसार मुळांशी सिंचन करा.',
    irrigationUnknown: 'सिंचनापूर्वी जमिनीतील ओलावा तपासा; पावसाची सध्याची माहिती उपलब्ध नाही.',
    fertilizerRain: 'पावसाची नोंद असताना खत देणे टाळा, त्यामुळे खत वाहून जाण्याचा धोका कमी होतो.',
    fertilizerHeat: 'पीक परिस्थिती योग्य असताना खत वापरा; पिकाची अवस्था आणि उत्पादनाच्या सूचनांचे पालन करा.',
    fertilizerNormal: 'पिकाच्या अवस्थेनुसार शिफारस आणि उत्पादनाच्या लेबलचे पालन करा.',
    fertilizerUnknown: 'खत देण्यापूर्वी स्थानिक शेत परिस्थिती आणि उत्पादनाचे लेबल तपासा.',
    sprayingRain: 'पावसाची नोंद असताना फवारणी टाळा. योग्य कोरड्या परिस्थितीची वाट पहा.',
    sprayingDry: 'सध्या पावसाची नोंद नाही. वारा, पानांचा कोरडेपणा आणि उत्पादनाच्या सूचना तपासा.',
    sprayingUnknown: 'सध्या पावसाची नोंद नाही. फवारणीपूर्वी स्थानिक परिस्थिती तपासा.',
    inspectionDamp: 'नोंदवलेल्या आर्द्रता किंवा पावसानंतर पानांवरील डाग तपासा.',
    inspectionNormal: 'कीड आणि रोगाची सुरुवातीची लक्षणे दिसतात का हे नियमित तपासा.',
    irrigationUnavailable: 'सिंचनापूर्वी जमिनीतील ओलावा तपासा; थेट पावसाची माहिती उपलब्ध नाही.',
    fertilizerUnavailable: 'खत देण्यापूर्वी पिकाच्या अवस्थेनुसार मार्गदर्शन आणि उत्पादनाच्या सूचनांचे पालन करा.',
    sprayingUnavailable: 'फवारणीपूर्वी स्थानिक हवामान, वारा आणि उत्पादनाच्या सूचना तपासा.',
    inspectionUnavailable: 'पिकांमध्ये दिसणारे बदल नियमितपणे तपासा.',
    bestTimeTitle: 'शेतीच्या कामांसाठी योग्य वेळ',
    bestTimeSubtitle: 'हे मार्गदर्शन फक्त सध्याच्या परिस्थितीवर आधारित आहे; वेळेनुसार अंदाज नाही.',
    suitable: 'योग्य',
    caution: 'काळजी घ्या',
    avoid: 'टाळा',
  },
  hi: {
    title: 'मौसम डैशबोर्ड',
    subtitle: 'वर्तमान मौसम और खेती के लिए उपयोगी मार्गदर्शन।',
    locationLabel: 'स्थान',
    locationRequired: 'गांव या शहर का नाम दर्ज करें।',
    changeLocation: 'बदलें',
    saveLocation: 'अपडेट करें',
    refreshWeather: 'मौसम रीफ़्रेश करें',
    refreshing: 'मौसम रीफ़्रेश हो रहा है…',
    loadingTitle: 'मौसम की जानकारी देखी जा रही है…',
    unavailableTitle: 'लाइव मौसम उपलब्ध नहीं है',
    unavailableDesc: 'मौसम सेवा अभी कॉन्फ़िगर नहीं है या सर्वर से जुड़ नहीं पा रही है।',
    liveUnavailableLabel: 'लाइव मौसम उपलब्ध नहीं',
    liveUnavailableMessage: 'लाइव मौसम सेवा उपलब्ध होने पर जानकारी यहां दिखाई देगी।',
    retry: 'फिर कोशिश करें',
    currentHeading: 'वर्तमान स्थिति',
    feelsLike: 'महसूस तापमान',
    updated: 'अपडेट',
    temperature: 'तापमान',
    humidity: 'नमी',
    rainfall: 'बारिश (पिछला घंटा)',
    wind: 'हवा',
    notAvailable: 'उपलब्ध नहीं',
    forecastTitle: '5-दिन का पूर्वानुमान',
    forecastSubtitle: 'लाइव 3-घंटे के पूर्वानुमान से दैनिक अधिकतम-कम तापमान और दर्ज बारिश।',
    forecastUnavailable: 'इस स्थान के लिए पूर्वानुमान अभी उपलब्ध नहीं है।',
    forecastIncomplete: (count) => `केवल ${count} पूर्वानुमान दिन उपलब्ध हैं।`,
    high: 'अधिकतम',
    low: 'न्यूनतम',
    rainfallForecast: 'दर्ज बारिश',
    adviceTitle: 'किसानों के लिए मौसम सलाह',
    adviceSubtitle: 'अभी दर्ज मौसम की स्थिति पर आधारित उपयोगी सुझाव।',
    adviceUnavailableSubtitle: 'अभी केवल सामान्य सुझाव; लाइव मौसम जानकारी उपलब्ध नहीं है।',
    bestTimeUnavailableSubtitle: 'वर्तमान मौसम जानकारी मिलने पर गतिविधि संबंधी सलाह अपडेट होगी।',
    irrigation: 'सिंचाई',
    fertilizer: 'उर्वरक का प्रयोग',
    spraying: 'कीटनाशक छिड़काव',
    inspection: 'फसल निरीक्षण',
    irrigationRain: 'अभी बारिश दर्ज है। सिंचाई करने से पहले मिट्टी की नमी जांचें।',
    irrigationHeat: 'जरूरत होने पर मिट्टी की नमी देखकर ठंडे समय में सिंचाई करें।',
    irrigationNormal: 'मिट्टी की नमी जांचें और जरूरत के अनुसार जड़ों में सिंचाई करें।',
    irrigationUnknown: 'सिंचाई से पहले मिट्टी की नमी जांचें; वर्तमान बारिश की जानकारी उपलब्ध नहीं है।',
    fertilizerRain: 'बारिश दर्ज होने पर बहाव कम करने के लिए उर्वरक डालने से बचें।',
    fertilizerHeat: 'फसल की स्थिति अनुकूल होने पर ही प्रयोग करें; फसल अवस्था और उत्पाद निर्देशों का पालन करें।',
    fertilizerNormal: 'फसल की अवस्था के अनुसार सलाह और उत्पाद लेबल का पालन करें।',
    fertilizerUnknown: 'उर्वरक डालने से पहले स्थानीय खेत की स्थिति और उत्पाद लेबल जांचें।',
    sprayingRain: 'बारिश दर्ज होने पर छिड़काव न करें। उपयुक्त सूखी स्थिति की प्रतीक्षा करें।',
    sprayingDry: 'अभी बारिश दर्ज नहीं है। छिड़काव से पहले हवा, पत्तियों का सूखापन और उत्पाद निर्देश जांचें।',
    sprayingUnknown: 'अभी बारिश की जानकारी दर्ज नहीं है। छिड़काव से पहले स्थानीय स्थिति जांचें।',
    inspectionDamp: 'दर्ज नमी या बारिश के बाद पत्तियों पर धब्बों की जांच करें।',
    inspectionNormal: 'कीट और रोग के शुरुआती लक्षणों के लिए पत्तियों की नियमित जांच करें।',
    irrigationUnavailable: 'सिंचाई से पहले मिट्टी की नमी जांचें; लाइव बारिश की जानकारी उपलब्ध नहीं है।',
    fertilizerUnavailable: 'उर्वरक डालने से पहले फसल अवस्था संबंधी सलाह और उत्पाद निर्देशों का पालन करें।',
    sprayingUnavailable: 'छिड़काव से पहले स्थानीय मौसम, हवा और उत्पाद निर्देश जांचें।',
    inspectionUnavailable: 'फसल में दिखाई देने वाले बदलावों की नियमित जांच करें।',
    bestTimeTitle: 'खेती के कामों का सही समय',
    bestTimeSubtitle: 'यह मार्गदर्शन केवल वर्तमान स्थिति पर आधारित है, समय-विशेष का पूर्वानुमान नहीं।',
    suitable: 'उपयुक्त',
    caution: 'सावधानी',
    avoid: 'बचें',
  },
}

const LOCALES = { en: 'en-IN', mr: 'mr-IN', hi: 'hi-IN' }

function toNumber(value) {
  if ((typeof value !== 'number' && typeof value !== 'string') || value === '') return null
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : null
}

function getConditionType(condition = '') {
  const value = String(condition).toLowerCase()
  if (/thunder|storm|squall/.test(value)) return 'stormy'
  if (/rain|drizzle|shower/.test(value)) return 'rainy'
  if (/fog|mist|haze|smoke/.test(value)) return 'foggy'
  if (/cloud|overcast/.test(value)) return 'cloudy'
  if (/clear|sun/.test(value)) return 'sunny'
  return 'default'
}

function getConditionIconName(conditionType) {
  if (conditionType === 'sunny') return 'sun'
  if (['cloudy', 'foggy', 'default'].includes(conditionType)) return 'cloud'
  return 'weather'
}

function getForecastItems(weather) {
  return Array.isArray(weather?.forecast) ? weather.forecast.slice(0, 5) : []
}

function getForecastDate(day, language) {
  if (day.date) {
    const date = new Date(`${day.date}T12:00:00`)
    if (!Number.isNaN(date.getTime())) {
      return {
        weekday: new Intl.DateTimeFormat(LOCALES[language] || LOCALES.en, {
          weekday: 'short',
        }).format(date),
        date: new Intl.DateTimeFormat(LOCALES[language] || LOCALES.en, {
          day: 'numeric',
          month: 'short',
        }).format(date),
      }
    }
  }
  return { weekday: '', date: '' }
}

function getGuidance(weather, copy) {
  if (Array.isArray(weather?.recommendations) && weather.recommendations.length) {
    return weather.recommendations.map((item) => ({
      key: item.key,
      title: item.title,
      icon: item.icon || 'sprout',
      status: item.status || 'caution',
      description: item.description || '',
      reason: item.reason || '',
      evidence: item.evidence || '',
      source: item.source || '',
    }))
  }

  if (!weather) {
    return [
      {
        key: 'irrigation',
        title: copy.irrigation,
        icon: 'droplet',
        status: 'caution',
        description: copy.irrigationUnavailable,
      },
      {
        key: 'fertilizer',
        title: copy.fertilizer,
        icon: 'sprout',
        status: 'caution',
        description: copy.fertilizerUnavailable,
      },
      {
        key: 'spraying',
        title: copy.spraying,
        icon: 'weather',
        status: 'caution',
        description: copy.sprayingUnavailable,
      },
      {
        key: 'inspection',
        title: copy.inspection,
        icon: 'leaf',
        status: 'suitable',
        description: copy.inspectionUnavailable,
      },
    ]
  }

  const temperature = toNumber(weather.temperature)
  const rainfall = toNumber(weather.rainfall)
  const humidity = toNumber(weather.humidity)
  const raining = rainfall !== null && rainfall > 0
  const hot = temperature !== null && temperature >= 32
  const humid = humidity !== null && humidity >= 75

  const irrigationStatus =
    rainfall === null ? 'caution' : raining ? 'avoid' : hot ? 'caution' : 'suitable'
  const fertilizerStatus =
    rainfall === null ? 'caution' : raining ? 'avoid' : hot ? 'caution' : 'suitable'
  const sprayingStatus = raining ? 'avoid' : 'caution'

  return [
    {
      key: 'irrigation',
      title: copy.irrigation,
      icon: 'droplet',
      status: irrigationStatus,
      description:
        rainfall === null
          ? copy.irrigationUnknown
          : raining
            ? copy.irrigationRain
            : hot
              ? copy.irrigationHeat
              : copy.irrigationNormal,
    },
    {
      key: 'fertilizer',
      title: copy.fertilizer,
      icon: 'sprout',
      status: fertilizerStatus,
      description:
        rainfall === null
          ? copy.fertilizerUnknown
          : raining
            ? copy.fertilizerRain
            : hot
              ? copy.fertilizerHeat
              : copy.fertilizerNormal,
    },
    {
      key: 'spraying',
      title: copy.spraying,
      icon: 'weather',
      status: sprayingStatus,
      description: rainfall === null
        ? copy.sprayingUnknown
        : raining
          ? copy.sprayingRain
          : copy.sprayingDry,
    },
    {
      key: 'inspection',
      title: copy.inspection,
      icon: 'leaf',
      status: 'suitable',
      description: humid || raining ? copy.inspectionDamp : copy.inspectionNormal,
    },
  ]
}

function formatUpdatedAt(value, language) {
  if (!value) return null
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return null
  return new Intl.DateTimeFormat(LOCALES[language] || LOCALES.en, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date)
}

export function WeatherAlertsSection({ alerts, copy }) {
  const activeAlerts = Array.isArray(alerts) ? alerts : []

  return (
    <section className="wx-section wx-alert-section wx-reveal" aria-label={copy.alertTitle}>
      <div className="wx-section-heading">
        <div>
          <h2>{copy.alertTitle}</h2>
          <p>{copy.alertSubtitle}</p>
        </div>
        <span className="wx-heading-icon wx-heading-risk">
          <Icon name="alertTriangle" size={20} />
        </span>
      </div>
      {activeAlerts.length === 0 ? (
        <div className="wx-alert-empty" role="status">
          <Icon name="check" size={18} />
          <p>{copy.alertEmpty}</p>
        </div>
      ) : (
        <div className="wx-alert-grid">
          {activeAlerts.map((alert, index) => (
            <article
              className={`wx-alert-card wx-alert-${alert.severity || 'warning'}`}
              key={`${alert.kind || 'alert'}-${index}`}
            >
              <div className="wx-alert-card-heading">
                <strong>{alert.title}</strong>
                <span className={`wx-alert-severity wx-alert-severity-${alert.severity || 'warning'}`}>
                  {alert.severity || 'warning'}
                </span>
              </div>
              <p>{alert.message}</p>
              <span className="wx-alert-evidence">{alert.evidence}</span>
              <small>{copy.alertSource}</small>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}

export default function WeatherPage() {
  const { language } = useLanguage()
  const copy = { ...COPY.en, ...(COPY[language] || {}) }
  const [location, setLocation] = useState(() => getLocalFarmProfile().district || 'Pune')
  const [editing, setEditing] = useState(false)
  const [locationInput, setLocationInput] = useState(location)
  const [crop, setCrop] = useState(() => getLocalFarmProfile().primaryCrop || 'Tomato')
  const [loading, setLoading] = useState(true)
  const [weather, setWeather] = useState(null)
  const [unavailable, setUnavailable] = useState(false)
  const [weatherError, setWeatherError] = useState('')
  const [locationError, setLocationError] = useState('')
  const requestId = useRef(0)

  const loadWeather = useCallback(async (loc, forceRefresh = false, selectedCrop = 'Tomato') => {
    const currentRequestId = ++requestId.current
    setLoading(true)
    setUnavailable(false)
    const result = await fetchWeatherReport(loc, {
      forceRefresh,
      crop: selectedCrop,
    })
    if (currentRequestId !== requestId.current) return

    if (result.available && result.weather) {
      setWeather(result.weather)
      setUnavailable(false)
      setWeatherError('')
    } else {
      setWeather(null)
      setUnavailable(true)
      setWeatherError(result.error || '')
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    loadWeather(location, false, crop)
    const intervalId = window.setInterval(() => {
      loadWeather(location, false, crop)
    }, 12 * 60 * 1000)
    return () => window.clearInterval(intervalId)
  }, [location, crop, loadWeather])

  const handleLocationSubmit = (event) => {
    event.preventDefault()
    const next = locationInput.trim()
    if (!next) {
      setLocationError(copy.locationRequired)
      return
    }
    setLocationError('')
    if (next === location) loadWeather(next, false, crop)
    else setLocation(next)
    const currentPrefs = getLocalFarmProfile()
    saveLocalFarmProfile({ ...currentPrefs, district: next })
    setEditing(false)
  }

  const handleCropChange = (event) => {
    const next = event.target.value
    setCrop(next)
    const currentPrefs = getLocalFarmProfile()
    saveLocalFarmProfile({ ...currentPrefs, primaryCrop: next })
  }

  const temperature = weather ? toNumber(weather.temperature) : null
  const minimumTemperature = weather ? toNumber(weather.minimumTemperatureC) : null
  const maximumTemperature = weather ? toNumber(weather.maximumTemperatureC) : null
  const humidity = weather ? toNumber(weather.humidity) : null
  const pressure = weather ? toNumber(weather.pressureHpa) : null
  const cloudCoverage = weather ? toNumber(weather.cloudCoveragePercent) : null
  const visibility = weather ? toNumber(weather.visibilityMeters) : null
  const rainfall = weather ? toNumber(weather.rainfall) : null
  const feelsLike = weather ? toNumber(weather.feelsLike) : null
  const windSpeed = weather ? toNumber(weather.windSpeedMps) : null
  const windDirection = weather ? toNumber(weather.windDirectionDegrees) : null
  const forecast = weather ? getForecastItems(weather) : []
  const guidance = getGuidance(weather, copy)
  const conditionType = getConditionType(weather?.condition)
  const conditionLabel = weather?.condition || copy.liveUnavailableLabel
  const conditionDescription =
    weather?.description || weather?.condition || copy.liveUnavailableMessage
  const updatedAt = weather ? formatUpdatedAt(weather.updatedAt, language) : null
  const getWeatherIconUrl = (icon) =>
    icon ? `https://openweathermap.org/img/wn/${encodeURIComponent(icon)}@2x.png` : null

  return (
    <div className="sm-page wx-page">
      <header className="wx-header">
        <div className="wx-heading">
          <span className="wx-eyebrow">{copy.currentHeading}</span>
          <h1 className="sm-page-title">{copy.title}</h1>
          <p className="sm-page-subtitle">{copy.subtitle}</p>
        </div>

        <div className="wx-header-actions">
          <div className="wx-location-control">
            <Icon name="mapPin" size={18} className="wx-location-icon" />
            {editing ? (
              <form onSubmit={handleLocationSubmit} className="wx-location-form">
                <input
                  type="text"
                  value={locationInput}
                  onChange={(event) => setLocationInput(event.target.value)}
                  aria-label={copy.locationLabel}
                  aria-invalid={Boolean(locationError)}
                  aria-describedby={locationError ? 'wx-location-error' : undefined}
                  autoFocus
                />
                <button type="submit" className="wx-location-save">
                  {copy.saveLocation}
                </button>
                {locationError && (
                  <span id="wx-location-error" className="wx-location-error" role="alert">
                    {locationError}
                  </span>
                )}
              </form>
            ) : (
              <>
                <span className="wx-location-name">{weather?.location || location}</span>
                <button
                  type="button"
                  onClick={() => {
                    setLocationInput(location)
                    setEditing(true)
                  }}
                  className="wx-location-change"
                >
                  {copy.changeLocation}
                </button>
              </>
            )}
          </div>
          <label className="wx-crop-control">
            <span>{copy.cropLabel}</span>
            <select value={crop} onChange={handleCropChange}>
              <option value="Tomato">{copy.cropTomato}</option>
              <option value="Potato">{copy.cropPotato}</option>
              <option value="Cotton">{copy.cropCotton}</option>
            </select>
          </label>
          <button
            type="button"
            className={`wx-refresh-button${loading ? ' is-loading' : ''}`}
            onClick={() => loadWeather(location, true, crop)}
            disabled={loading}
          >
            <Icon name="refresh" size={17} />
            <span>{loading ? copy.refreshing : copy.refreshWeather}</span>
          </button>
        </div>
      </header>

      <>
        {loading && !weather && (
          <div className="wx-data-banner wx-data-banner-loading" role="status" aria-live="polite">
            <span className="wx-data-banner-icon">
              <Icon name="sprout" size={19} />
            </span>
            <div>
              <strong>{copy.loadingTitle}</strong>
              <p>{copy.liveUnavailableMessage}</p>
            </div>
          </div>
        )}
        {unavailable && (
          <div className="wx-data-banner wx-data-banner-unavailable" role="alert">
            <span className="wx-data-banner-icon">
              <Icon name="info" size={19} />
            </span>
            <div className="wx-data-banner-copy">
              <strong>{copy.unavailableTitle}</strong>
              <p>{weatherError || copy.unavailableDesc}</p>
            </div>
            <button
              type="button"
              onClick={() => loadWeather(location, true, crop)}
              className="wx-banner-retry"
            >
              <Icon name="refresh" size={16} />
              <span>{copy.retry}</span>
            </button>
          </div>
        )}
        {loading && weather && (
          <div className="wx-refresh-status" role="status" aria-live="polite">
            <span className="wx-refresh-dot" />
            {copy.refreshing}
          </div>
        )}

          <section
            className={`wx-hero wx-condition-${conditionType}`}
            aria-label={copy.currentHeading}
          >
            <div className="wx-hero-copy">
              <span className="wx-condition-label">
                {weather?.icon ? (
                  <img
                    className="wx-current-weather-icon"
                    src={getWeatherIconUrl(weather.icon)}
                    alt=""
                  />
                ) : (
                  <Icon name={getConditionIconName(conditionType)} size={18} />
                )}
                <span>{conditionLabel}</span>
              </span>
              <div
                className={`wx-temperature${temperature === null ? ' wx-temperature-unavailable' : ''}`}
                aria-label={temperature === null ? copy.notAvailable : `${temperature}°C`}
              >
                {temperature === null ? '—' : `${temperature}°`}
                {temperature !== null && <span>C</span>}
              </div>
              <p className={`wx-description${weather ? '' : ' wx-description-unavailable'}`}>
                {conditionDescription}
              </p>
              <div className="wx-hero-meta">
                {feelsLike !== null && (
                  <span>
                    {copy.feelsLike} <strong>{feelsLike}°C</strong>
                  </span>
                )}
                {updatedAt && (
                  <span>
                    {copy.updated} <strong>{updatedAt}</strong>
                  </span>
                )}
              </div>
            </div>

            <div className={`wx-illustration wx-illustration-${conditionType}`} aria-hidden="true">
              {conditionType === 'sunny' && (
                <span className="wx-art-sun">
                  <Icon name="sun" size={88} />
                </span>
              )}
              {['cloudy', 'rainy', 'stormy', 'foggy', 'default'].includes(conditionType) && (
                <span className="wx-art-cloud">
                  <Icon name={getConditionIconName(conditionType)} size={112} />
                </span>
              )}
              {(conditionType === 'rainy' || conditionType === 'stormy') && (
                <span className="wx-rain-drops">
                  <i />
                  <i />
                  <i />
                  <i />
                </span>
              )}
              {conditionType === 'stormy' && <span className="wx-lightning" />}
              {conditionType === 'foggy' && (
                <span className="wx-fog-banks">
                  <i />
                  <i />
                  <i />
                </span>
              )}
            </div>

            <div className="wx-hero-location">
              <Icon name="mapPin" size={16} />
              <span>{weather?.location || location}</span>
            </div>
          </section>

          <section className="wx-metrics" aria-label={copy.currentHeading}>
            <article className="wx-metric-card wx-reveal">
              <span className="wx-metric-icon wx-icon-temperature">
                <Icon name="sun" size={21} />
              </span>
              <span className="wx-metric-label">{copy.temperature}</span>
              <strong>{temperature === null ? copy.notAvailable : `${temperature}°C`}</strong>
            </article>
            <article className="wx-metric-card wx-reveal">
              <span className="wx-metric-icon wx-icon-temperature">
                <Icon name="sun" size={21} />
              </span>
              <span className="wx-metric-label">{copy.minimumTemperature}</span>
              <strong>
                {minimumTemperature === null ? copy.notAvailable : `${minimumTemperature.toFixed(1)}°C`}
              </strong>
            </article>
            <article className="wx-metric-card wx-reveal">
              <span className="wx-metric-icon wx-icon-temperature">
                <Icon name="sun" size={21} />
              </span>
              <span className="wx-metric-label">{copy.maximumTemperature}</span>
              <strong>
                {maximumTemperature === null ? copy.notAvailable : `${maximumTemperature.toFixed(1)}°C`}
              </strong>
            </article>
            <article className="wx-metric-card wx-reveal">
              <span className="wx-metric-icon wx-icon-humidity">
                <Icon name="droplet" size={21} />
              </span>
              <span className="wx-metric-label">{copy.humidity}</span>
              <strong>{humidity === null ? copy.notAvailable : `${humidity}%`}</strong>
            </article>
            <article className="wx-metric-card wx-reveal">
              <span className="wx-metric-icon wx-icon-rainfall">
                <Icon name="weather" size={21} />
              </span>
              <span className="wx-metric-label">{copy.rainfall}</span>
              <strong>
                {rainfall === null ? copy.noRainfallReported : `${rainfall.toFixed(1)} mm`}
              </strong>
            </article>
            <article className="wx-metric-card wx-reveal">
              <span className="wx-metric-icon wx-icon-wind">
                <Icon name="wind" size={21} />
              </span>
              <span className="wx-metric-label">{copy.wind}</span>
              <strong>
                {windSpeed === null ? copy.notAvailable : `${windSpeed.toFixed(1)} m/s`}
                {windDirection !== null && ` · ${Math.round(windDirection)}°`}
              </strong>
            </article>
            <article className="wx-metric-card wx-reveal">
              <span className="wx-metric-icon wx-icon-pressure">
                <Icon name="wind" size={21} />
              </span>
              <span className="wx-metric-label">{copy.pressure}</span>
              <strong>{pressure === null ? copy.notAvailable : `${pressure} hPa`}</strong>
            </article>
            <article className="wx-metric-card wx-reveal">
              <span className="wx-metric-icon wx-icon-cloud">
                <Icon name="cloud" size={21} />
              </span>
              <span className="wx-metric-label">{copy.cloudCoverage}</span>
              <strong>
                {cloudCoverage === null ? copy.notAvailable : `${cloudCoverage}%`}
              </strong>
            </article>
            <article className="wx-metric-card wx-reveal">
              <span className="wx-metric-icon wx-icon-visibility">
                <Icon name="mapPin" size={21} />
              </span>
              <span className="wx-metric-label">{copy.visibility}</span>
              <strong>
                {visibility === null ? copy.notAvailable : `${(visibility / 1000).toFixed(1)} km`}
              </strong>
            </article>
          </section>
          <p className="wx-source-note">
            <Icon name="info" size={15} />
            {copy.actualSource}
          </p>

          {weather && <WeatherAlertsSection alerts={weather.alerts} copy={copy} />}

          <section className="wx-section wx-reveal" aria-label={copy.forecastTitle}>
            <div className="wx-section-heading">
              <div>
                <h2>{copy.forecastTitle}</h2>
                <p>{copy.forecastSubtitle}</p>
              </div>
              <span className="wx-heading-icon">
                <Icon name="weather" size={20} />
              </span>
            </div>
            {forecast.length === 0 ? (
              <div className="wx-empty-note">
                <Icon name="info" size={18} />
                <p>{copy.forecastUnavailable}</p>
              </div>
            ) : (
              <>
                <div className="wx-forecast-list">
                  {forecast.map((day, index) => {
                    const date = getForecastDate(day, language)
                    const high = toNumber(day.high)
                    const low = toNumber(day.low)
                    const rain = toNumber(day.rainfallMm)
                    const dayType = getConditionType(day.condition)
                    return (
                      <article
                        key={day.date || `${date.weekday}-${index}`}
                        className="wx-forecast-card"
                      >
                        <strong className="wx-forecast-weekday">{date.weekday || copy.currentHeading}</strong>
                        <span className="wx-forecast-date">{date.date}</span>
                        <span className={`wx-forecast-icon wx-forecast-${dayType}`}>
                          {day.icon ? (
                            <img
                              src={getWeatherIconUrl(day.icon)}
                              alt={day.condition}
                            />
                          ) : (
                            <Icon name={getConditionIconName(dayType)} size={25} />
                          )}
                        </span>
                        <span className="wx-forecast-temperatures">
                          <b>{copy.high} {high === null ? '—' : `${high}°`}</b>
                          <span>{copy.low} {low === null ? '—' : `${low}°`}</span>
                        </span>
                        <span className="wx-forecast-rain">
                          {copy.rainfallForecast}:{' '}
                          {rain === null ? copy.noRainfallReported : `${rain.toFixed(1)} mm`}
                        </span>
                        <span className="wx-forecast-detail">
                          {copy.forecastHumidity}:{' '}
                          {toNumber(day.humidityPercent) === null
                            ? '—'
                            : `${Math.round(toNumber(day.humidityPercent))}%`}
                        </span>
                        <span className="wx-forecast-detail">
                          {copy.forecastWind}:{' '}
                          {toNumber(day.windSpeedMps) === null
                            ? '—'
                            : `${toNumber(day.windSpeedMps).toFixed(1)} m/s`}
                        </span>
                      </article>
                    )
                  })}
                </div>
                {forecast.length < 5 && (
                  <p className="wx-forecast-note">{copy.forecastIncomplete(forecast.length)}</p>
                )}
              </>
            )}
          </section>

          <section className="wx-section wx-reveal" aria-label={copy.adviceTitle}>
            <div className="wx-section-heading">
              <div>
                <h2>{copy.adviceTitle}</h2>
                <p>{weather ? copy.adviceSubtitle : copy.adviceUnavailableSubtitle}</p>
              </div>
              <span className="wx-heading-icon wx-heading-advice">
                <Icon name="sprout" size={20} />
              </span>
            </div>
            <div className="wx-advice-grid">
              {guidance.map((item) => (
                <article className="wx-advice-card" key={item.key}>
                  <span className="wx-advice-icon">
                    <Icon name={item.icon} size={20} />
                  </span>
                  <div className="wx-advice-card-heading">
                    <h3>{item.title}</h3>
                    <span className={`wx-status-badge wx-status-${item.status}`}>
                      {copy[item.status]}
                    </span>
                  </div>
                  <p>{item.description}</p>
                  {item.reason && (
                    <p className="wx-advice-explanation">
                      <strong>{copy.recommendationReason}:</strong> {item.reason}
                    </p>
                  )}
                  {item.evidence && (
                    <p className="wx-advice-evidence">
                      <strong>{copy.recommendationEvidence}:</strong> {item.evidence}
                    </p>
                  )}
                </article>
              ))}
            </div>
          </section>

          <section className="wx-section wx-reveal" aria-label={copy.bestTimeTitle}>
            <div className="wx-section-heading">
              <div>
                <h2>{copy.bestTimeTitle}</h2>
                <p>{weather ? copy.bestTimeSubtitle : copy.bestTimeUnavailableSubtitle}</p>
              </div>
              <span className="wx-heading-icon">
                <Icon name="wind" size={20} />
              </span>
            </div>
            <div className="wx-activity-grid">
              {guidance.map((item) => (
                <div className="wx-activity-item" key={item.key}>
                  <span className="wx-activity-icon">
                    <Icon name={item.icon} size={18} />
                  </span>
                  <span className="wx-activity-name">{item.title}</span>
                  <span className={`wx-status-badge wx-status-${item.status}`}>
                    {copy[item.status]}
                  </span>
                </div>
              ))}
            </div>
          </section>

      </>
    </div>
  )
}
