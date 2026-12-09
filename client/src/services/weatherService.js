import { apiGetWeather } from '../lib/api.js'

function toNumber(value) {
  if ((typeof value !== 'number' && typeof value !== 'string') || value === '') return null
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : null
}

function localDateKey(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function summarizeForecast(entries) {
  const days = new Map()

  for (const entry of entries) {
    const dateTime = new Date(entry?.dateTime)
    if (!entry || Number.isNaN(dateTime.getTime())) continue

    const date = localDateKey(dateTime)
    let day = days.get(date)
    if (!day) {
      day = {
        date,
        high: null,
        low: null,
        rainfallMm: 0,
        hasRainfall: false,
        conditions: new Map(),
      }
      days.set(date, day)
    }

    const temperature = toNumber(entry.temperatureC)
    if (temperature !== null) {
      day.high = day.high === null ? temperature : Math.max(day.high, temperature)
      day.low = day.low === null ? temperature : Math.min(day.low, temperature)
    }

    const rainfall = toNumber(entry.rainfallMm?.threeHour)
    if (rainfall !== null) {
      day.rainfallMm += rainfall
      day.hasRainfall = true
    }

    const description = typeof entry.description === 'string' ? entry.description : ''
    const icon = typeof entry.icon === 'string' ? entry.icon : null
    if (description || icon) {
      const key = `${icon || ''}|${description}`
      const condition = day.conditions.get(key) || { description, icon, count: 0 }
      condition.count += 1
      day.conditions.set(key, condition)
    }
  }

  return [...days.values()].slice(0, 5).map((day) => {
    const condition = [...day.conditions.values()].sort((a, b) => b.count - a.count)[0]
    return {
      date: day.date,
      high: day.high,
      low: day.low,
      rainfallMm: day.hasRainfall ? day.rainfallMm : null,
      condition: condition?.description || '',
      icon: condition?.icon || null,
    }
  })
}

export async function fetchWeatherReport(location = 'Pune') {
  try {
    const response = await apiGetWeather(location)
    const data = response?.data
    const current = data?.current

    if (data?.available !== true || !current) {
      return {
        available: false,
        error: response?.message || 'Live weather data is unavailable.',
        location,
      }
    }

    const forecast = summarizeForecast(Array.isArray(data.forecast) ? data.forecast : [])
    const description = current.description || data.condition || ''

    return {
      available: true,
      weather: {
        location: data.location || [current.location?.name, current.location?.country].filter(Boolean).join(', '),
        temperature: toNumber(current.temperatureC),
        feelsLike: toNumber(current.feelsLikeC),
        humidity: toNumber(current.humidityPercent),
        rainfall: toNumber(current.rainfallMm?.oneHour),
        windSpeedMps: toNumber(current.windSpeedMps),
        windDirectionDegrees: toNumber(current.windDirectionDegrees),
        condition: description,
        description,
        icon: current.icon || null,
        updatedAt: data.updatedAt,
        forecast,
      },
    }
  } catch (error) {
    return {
      available: false,
      error: error.message || 'Could not retrieve live weather data.',
      location,
    }
  }
}
