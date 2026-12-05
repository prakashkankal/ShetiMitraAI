import { apiGetWeather } from '../lib/api.js'

/**
 * Clearly marked development mock weather & forecast data.
 * Used ONLY when the live weather endpoint returns unavailable (e.g. missing WEATHER_API_KEY)
 * or for multi-day rain forecast since /api/v1/weather returns current weather only.
 */
export const DEV_MOCK_WEATHER = {
  location: 'Pune, IN',
  temperature: 28,
  feelsLike: 30,
  humidity: 76,
  windSpeed: 9,
  rainfall: 0,
  condition: 'Partly Cloudy',
  diseaseRisk: {
    level: 'Moderate',
    disease: 'Early Blight (Alternaria solani)',
    severity: 'Medium',
    percentage: 68,
  },
  updatedAt: new Date().toISOString(),
  isMockData: true,
}

export function buildDevMockRainForecast(baseWeather) {
  const temp = baseWeather?.temperature ?? 28
  const hum = baseWeather?.humidity ?? 72
  const baseRain = (baseWeather?.rainfall ?? 0) > 0 ? 70 : hum > 75 ? 45 : 15

  const days = [0, 1, 2, 3, 4].map((offset) => {
    const d = new Date(Date.now() + offset * 86400000)
    const rainChance = Math.min(90, Math.max(5, baseRain + (offset === 2 ? 25 : offset === 3 ? 10 : -offset * 5)))
    return {
      dayLabel: offset === 0 ? 'Today' : d.toLocaleDateString('en-IN', { weekday: 'short' }),
      dateLabel: d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
      high: Math.round(temp + (offset % 2 === 0 ? 1 : -1)),
      low: Math.round(temp - 9),
      rainChance,
      isMockData: true,
    }
  })

  return days
}

export function buildTomatoAdvisory(weather, language = 'en') {
  const temp = weather?.temperature ?? 28
  const humidity = weather?.humidity ?? 70
  const rainfall = weather?.rainfall ?? 0
  const riskLevel = weather?.diseaseRisk?.level || 'Low'

  if (language === 'mr') {
    const tips = []
    if (humidity >= 75) {
      tips.push('हवेतील आर्द्रता जास्त आहे. टोमॅटोच्या खालच्या पानांवर तपकिरी डाग (करपा) तपासत रहा.')
    } else {
      tips.push('हवामान सध्या टोमॅटोच्या वाढीसाठी अनुकूल आहे. नियमित निरीक्षण सुरू ठेवा.')
    }
    if (rainfall > 0) {
      tips.push('पाऊस चालू असल्यास फवारणी थांबवा आणि शेतात पाणी साचू देऊ नका.')
    } else {
      tips.push('ठिबक सिंचनाने थेट मुळांना पाणी द्या; पानांवर पाणी पडू देऊ नका.')
    }
    if (temp >= 32) {
      tips.push('दुपारचे तापमान जास्त असल्याने सकाळी किंवा संध्याकाळी सिंचन करा.')
    } else {
      tips.push('झाडांमधील हवा खेळती राहण्यासाठी जमिनीलगतची जुनी पाने काढून टाका.')
    }
    return { riskLevel, tips }
  }

  if (language === 'hi') {
    const tips = []
    if (humidity >= 75) {
      tips.push('हवा में नमी अधिक है। टमाटर की निचली पत्तियों पर भूरे धब्बे (झुलसा) की नियमित जांच करें।')
    } else {
      tips.push('मौसम टमाटर की फसल के लिए सामान्य है। सप्ताह में दो बार पत्तियों की जांच करें।')
    }
    if (rainfall > 0) {
      tips.push('बारिश होने पर छिड़काव रोक दें और खेत में जल निकासी साफ रखें।')
    } else {
      tips.push('पौधों की जड़ों में ड्रिप से सिंचाई करें, पत्तियों को गीला करने से बचें।')
    }
    if (temp >= 32) {
      tips.push('तेज़ गर्मी से बचाने के लिए सुबह या शाम के समय ही सिंचाई करें।')
    } else {
      tips.push('हवा के सही प्रवाह के लिए जमीन से सटी पुरानी पत्तियां हटा दें।')
    }
    return { riskLevel, tips }
  }

  const tips = []
  if (humidity >= 75) {
    tips.push('Humidity is high. Check the lower tomato leaves for brown spots (Early or Late Blight).')
  } else {
    tips.push('Weather is currently favorable for tomato growth. Keep checking leaves twice a week.')
  }
  if (rainfall > 0) {
    tips.push('Avoid spraying while it is raining and ensure rainwater drains quickly from rows.')
  } else {
    tips.push('Water directly at the plant roots using drip irrigation so leaves stay dry.')
  }
  if (temp >= 32) {
    tips.push('Daytime heat is high — water early in the morning or late afternoon.')
  } else {
    tips.push('Trim old leaves touching the soil so air moves freely around your plants.')
  }

  return { riskLevel, tips }
}

export async function fetchWeatherReport(location = 'Pune') {
  try {
    const res = await apiGetWeather(location)
    if (res?.data && res.data.available !== false) {
      const live = { ...res.data, isMockData: false }
      return {
        available: true,
        weather: live,
        forecast: buildDevMockRainForecast(live),
        forecastIsMock: true,
      }
    }
    return {
      available: false,
      reason: res?.data?.reason || 'WEATHER_UNAVAILABLE',
      location,
    }
  } catch (err) {
    return {
      available: false,
      reason: err.message || 'WEATHER_FETCH_FAILED',
      location,
    }
  }
}
