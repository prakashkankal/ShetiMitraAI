import { config } from '../config/env.js'
import { ApiError } from '../utils/ApiError.js'

const cache = new Map()
const CACHE_TTL_MS = 5 * 60 * 1000
const MAX_CACHE_ENTRIES = 100
const API_BASE_URL = 'https://api.openweathermap.org/data/2.5'
const REQUEST_TIMEOUT_MS = 10_000
const ALLOWED_CROPS = new Set(['Tomato', 'Potato', 'Cotton'])

function numberOrNull(value) {
  return typeof value === 'number' && Number.isFinite(value) ? value : null
}

function clone(value) {
  return JSON.parse(JSON.stringify(value))
}

function getCachedWeather(cacheKey, forceRefresh) {
  if (forceRefresh) return null

  const now = Date.now()
  for (const [key, entry] of cache) {
    if (now - entry.fetchedAt >= CACHE_TTL_MS) cache.delete(key)
  }

  const entry = cache.get(cacheKey)
  return entry ? clone(entry.data) : null
}

function cacheWeather(cacheKey, data) {
  if (cache.size >= MAX_CACHE_ENTRIES && !cache.has(cacheKey)) {
    const oldestKey = cache.keys().next().value
    if (oldestKey) cache.delete(oldestKey)
  }
  cache.set(cacheKey, { data: clone(data), fetchedAt: Date.now() })
}

function normalizeCrop(crop) {
  if (typeof crop !== 'string') return 'Tomato'
  const match = [...ALLOWED_CROPS].find((value) => value.toLowerCase() === crop.trim().toLowerCase())
  return match || 'Tomato'
}

function round(value, digits = 1) {
  const factor = 10 ** digits
  return Math.round(value * factor) / factor
}

function average(values) {
  if (!values.length) return null
  return round(values.reduce((total, value) => total + value, 0) / values.length)
}

function localDateKey(timestamp, timezoneOffsetSeconds = 0) {
  return new Date((timestamp + timezoneOffsetSeconds) * 1000).toISOString().slice(0, 10)
}

function mostCommonCondition(entries) {
  const conditions = new Map()
  for (const entry of entries) {
    const description = typeof entry.description === 'string' ? entry.description : ''
    const icon = typeof entry.icon === 'string' ? entry.icon : null
    if (!description && !icon) continue
    const key = `${icon || ''}|${description}`
    const existing = conditions.get(key) || { description, icon, count: 0 }
    existing.count += 1
    conditions.set(key, existing)
  }

  return [...conditions.values()].sort((a, b) => b.count - a.count)[0] || {
    description: '',
    icon: null,
  }
}

function providerError(status) {
  if (status === 404) {
    return new ApiError(404, 'Location not found. Check the village or city name.', 'LOCATION_NOT_FOUND')
  }
  if (status === 401 || status === 403) {
    return new ApiError(
      503,
      'The weather API key is invalid or not authorized.',
      'WEATHER_API_KEY_INVALID'
    )
  }
  if (status === 429) {
    return new ApiError(429, 'The weather provider rate limit has been reached. Try again later.', 'WEATHER_RATE_LIMITED')
  }
  if (status >= 500) {
    return new ApiError(502, 'The weather provider is temporarily unavailable.', 'WEATHER_PROVIDER_ERROR')
  }
  return new ApiError(502, 'The weather provider rejected the request.', 'WEATHER_PROVIDER_ERROR')
}

async function fetchWeather(endpoint, location, fetch) {
  const url = new URL(`${API_BASE_URL}/${endpoint}`)
  url.searchParams.set('q', location)
  url.searchParams.set('appid', config.WEATHER_API_KEY)
  url.searchParams.set('units', 'metric')

  let response
  try {
    response = await fetch(url.toString(), { signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) })
  } catch (error) {
    if (error?.name === 'TimeoutError' || error?.name === 'AbortError') {
      throw new ApiError(504, 'The weather provider did not respond in time.', 'WEATHER_TIMEOUT')
    }
    throw new ApiError(502, 'Could not connect to the weather provider.', 'WEATHER_NETWORK_ERROR')
  }

  if (!response.ok) throw providerError(response.status)

  try {
    return await response.json()
  } catch {
    throw new ApiError(502, 'The weather provider returned an invalid response.', 'WEATHER_INVALID_RESPONSE')
  }
}

function mapCurrentWeather(raw) {
  if (
    !raw ||
    !raw.main ||
    numberOrNull(raw.main.temp) === null ||
    typeof raw.name !== 'string' ||
    !raw.sys ||
    !raw.coord
  ) {
    throw new ApiError(502, 'The weather provider returned incomplete current conditions.', 'WEATHER_INVALID_RESPONSE')
  }

  const weather = raw.weather?.[0] || {}
  const rainfallMm = {
    oneHour: numberOrNull(raw.rain?.['1h']),
    threeHour: numberOrNull(raw.rain?.['3h']),
  }
  const temperatureC = raw.main.temp
  const feelsLikeC = numberOrNull(raw.main.feels_like)
  const windSpeedMps = numberOrNull(raw.wind?.speed)

  return {
    location: {
      name: raw.name,
      country: typeof raw.sys.country === 'string' ? raw.sys.country : null,
    },
    latitude: numberOrNull(raw.coord.lat),
    longitude: numberOrNull(raw.coord.lon),
    temperatureC,
    feelsLikeC,
    minimumTemperatureC: numberOrNull(raw.main.temp_min),
    maximumTemperatureC: numberOrNull(raw.main.temp_max),
    humidityPercent: numberOrNull(raw.main.humidity),
    pressureHpa: numberOrNull(raw.main.pressure),
    windSpeedMps,
    windDirectionDegrees: numberOrNull(raw.wind?.deg),
    cloudCoveragePercent: numberOrNull(raw.clouds?.all),
    timezoneOffsetSeconds: numberOrNull(raw.timezone),
    description: typeof weather.description === 'string' ? weather.description : '',
    icon: typeof weather.icon === 'string' ? weather.icon : null,
    rainfallMm,
    visibilityMeters: numberOrNull(raw.visibility),
    legacy: {
      location: `${raw.name}${raw.sys.country ? `, ${raw.sys.country}` : ''}`,
      temperature: Math.round(temperatureC),
      feelsLike: feelsLikeC === null ? null : Math.round(feelsLikeC),
      humidity: numberOrNull(raw.main.humidity),
      windSpeed: windSpeedMps === null ? null : Math.round(windSpeedMps * 3.6),
      condition: typeof weather.description === 'string' ? weather.description : '',
      rainfall: rainfallMm.oneHour,
    },
  }
}

function mapForecast(raw, timezoneOffsetSeconds = 0) {
  if (!raw || !Array.isArray(raw.list)) {
    throw new ApiError(502, 'The weather provider returned an invalid forecast.', 'WEATHER_INVALID_RESPONSE')
  }

  return raw.list.map((item) => {
    const weather = item.weather?.[0] || {}
    const timestamp = numberOrNull(item.dt)
    if (timestamp === null) {
      throw new ApiError(502, 'The weather provider returned an invalid forecast time.', 'WEATHER_INVALID_RESPONSE')
    }

    const offset = numberOrNull(timezoneOffsetSeconds) ?? 0
    return {
      dateTime: new Date(timestamp * 1000).toISOString(),
      dateKey: localDateKey(timestamp, offset),
      temperatureC: numberOrNull(item.main?.temp),
      feelsLikeC: numberOrNull(item.main?.feels_like),
      minimumTemperatureC: numberOrNull(item.main?.temp_min),
      maximumTemperatureC: numberOrNull(item.main?.temp_max),
      humidityPercent: numberOrNull(item.main?.humidity),
      pressureHpa: numberOrNull(item.main?.pressure),
      rainfallMm: {
        threeHour: numberOrNull(item.rain?.['3h']),
      },
      windSpeedMps: numberOrNull(item.wind?.speed),
      windDirectionDegrees: numberOrNull(item.wind?.deg),
      cloudCoveragePercent: numberOrNull(item.clouds?.all),
      description: typeof weather.description === 'string' ? weather.description : '',
      icon: typeof weather.icon === 'string' ? weather.icon : null,
    }
  })
}

function aggregateDailyForecast(entries) {
  const days = new Map()

  for (const entry of entries) {
    const date = entry.dateKey || entry.dateTime?.slice(0, 10)
    if (!date) continue
    const day = days.get(date) || {
      date,
      high: null,
      low: null,
      rainfallMm: null,
      humidityValues: [],
      windValues: [],
      cloudValues: [],
      entries: [],
    }

    const temperature = numberOrNull(entry.temperatureC)
    const minimum = numberOrNull(entry.minimumTemperatureC) ?? temperature
    const maximum = numberOrNull(entry.maximumTemperatureC) ?? temperature
    if (minimum !== null) day.low = day.low === null ? minimum : Math.min(day.low, minimum)
    if (maximum !== null) day.high = day.high === null ? maximum : Math.max(day.high, maximum)

    const rainfall = numberOrNull(entry.rainfallMm?.threeHour)
    if (rainfall !== null) {
      day.rainfallMm = (day.rainfallMm ?? 0) + rainfall
    }

    const humidity = numberOrNull(entry.humidityPercent)
    if (humidity !== null) day.humidityValues.push(humidity)
    const wind = numberOrNull(entry.windSpeedMps)
    if (wind !== null) day.windValues.push(wind)
    const cloud = numberOrNull(entry.cloudCoveragePercent)
    if (cloud !== null) day.cloudValues.push(cloud)
    day.entries.push(entry)
    days.set(date, day)
  }

  return [...days.values()].slice(0, 5).map((day) => {
    const condition = mostCommonCondition(day.entries)
    return {
      date: day.date,
      high: day.high,
      low: day.low,
      rainfallMm: day.rainfallMm === null ? null : round(day.rainfallMm),
      humidityPercent: average(day.humidityValues),
      windSpeedMps: day.windValues.length ? round(Math.max(...day.windValues)) : null,
      cloudCoveragePercent: average(day.cloudValues),
      condition: condition.description,
      icon: condition.icon,
      entryCount: day.entries.length,
    }
  })
}

function forecastRainfall(entries) {
  return entries.reduce((total, entry) => {
    const rainfall = numberOrNull(entry.rainfallMm?.threeHour)
    return rainfall === null ? total : total + rainfall
  }, 0)
}

function createAlert(kind, severity, title, message, evidence) {
  return {
    kind,
    severity,
    title,
    message,
    evidence,
    source: 'calculated',
    basis: 'OpenWeatherMap current and forecast data',
  }
}

function generateWeatherAlerts(current, forecastEntries, dailyForecast) {
  const alerts = []
  const heavyRainDay = dailyForecast.find((day) => day.rainfallMm !== null && day.rainfallMm >= 50)
  const heavyRainPeriod = forecastEntries.find(
    (entry) => numberOrNull(entry.rainfallMm?.threeHour) !== null
      && entry.rainfallMm.threeHour >= 10,
  )
  if (heavyRainDay || heavyRainPeriod) {
    const rainfall = heavyRainPeriod?.rainfallMm.threeHour ?? heavyRainDay.rainfallMm
    const date = heavyRainPeriod?.dateKey || heavyRainDay.date
    alerts.push(createAlert(
      'heavy-rain',
      'severe',
      'Heavy rainfall expected',
      'The forecast indicates heavy rainfall. Delay field work where standing water or runoff is a risk.',
      `${rainfall.toFixed(1)} mm is forecast for ${date}.`,
    ))
  }

  const hotDay = dailyForecast.find((day) => day.high !== null && day.high >= 35)
  if (hotDay) {
    alerts.push(createAlert(
      'high-temperature',
      'warning',
      'High temperature expected',
      'High temperatures are forecast. Plan field work for cooler hours and monitor crop water needs.',
      `Forecast high of ${hotDay.high.toFixed(1)}°C on ${hotDay.date}.`,
    ))
  }

  const coldDay = dailyForecast.find((day) => day.low !== null && day.low <= 10)
  if (coldDay) {
    alerts.push(createAlert(
      'low-temperature',
      'warning',
      'Low temperature expected',
      'Low temperatures are forecast. Protect sensitive crops and adjust field activity timing.',
      `Forecast low of ${coldDay.low.toFixed(1)}°C on ${coldDay.date}.`,
    ))
  }

  const windyDay = dailyForecast.find((day) => day.windSpeedMps !== null && day.windSpeedMps >= 10)
  if (windyDay) {
    alerts.push(createAlert(
      'strong-wind',
      'warning',
      'Strong winds expected',
      'Strong winds are forecast. Avoid spraying and secure loose field materials.',
      `Forecast maximum wind of ${windyDay.windSpeedMps.toFixed(1)} m/s on ${windyDay.date}.`,
    ))
  }

  const stormEntry = forecastEntries.find((entry) =>
    /thunder|storm|squall/i.test(entry.description || ''),
  )
  if (stormEntry) {
    alerts.push(createAlert(
      'unfavourable-weather',
      'warning',
      'Unfavourable weather forecast',
      'Thunderstorm or squall conditions are forecast. Pause exposed field work and follow local safety guidance.',
      `${stormEntry.description} is forecast for ${stormEntry.dateKey}.`,
    ))
  }

  return alerts
}

function recommendation(key, title, icon, status, description, reason, evidence) {
  return {
    key,
    title,
    icon,
    status,
    description,
    reason,
    evidence,
    source: 'calculated',
    basis: 'OpenWeatherMap current and forecast data',
  }
}

function generateAgriculturalRecommendations(current, forecastEntries, dailyForecast, crop) {
  const currentRain = numberOrNull(current.rainfallMm?.oneHour) ?? 0
  const nextTwentyFourHours = forecastEntries.slice(0, 8)
  const expectedRain = forecastRainfall(nextTwentyFourHours)
  const rainExpected = expectedRain >= 1
  const currentTemperature = numberOrNull(current.temperatureC)
  const forecastHigh = dailyForecast.reduce(
    (highest, day) => day.high === null ? highest : Math.max(highest ?? -Infinity, day.high),
    null,
  )
  const forecastLow = dailyForecast.reduce(
    (lowest, day) => day.low === null ? lowest : Math.min(lowest ?? Infinity, day.low),
    null,
  )
  const hot = (currentTemperature !== null && currentTemperature >= 32)
    || (forecastHigh !== null && forecastHigh >= 35)
  const cold = (currentTemperature !== null && currentTemperature <= 10)
    || (forecastLow !== null && forecastLow <= 10)
  const currentWind = numberOrNull(current.windSpeedMps) ?? 0
  const forecastWind = dailyForecast.reduce(
    (highest, day) => day.windSpeedMps === null
      ? highest
      : Math.max(highest ?? 0, day.windSpeedMps),
    null,
  )
  const strongWind = currentWind >= 5 || (forecastWind !== null && forecastWind >= 5)
  const humidity = numberOrNull(current.humidityPercent)
  const humid = humidity !== null && humidity >= 75

  const rainEvidence = `Current rainfall: ${currentRain.toFixed(1)} mm in the last hour; expected rainfall in the next 24 hours: ${expectedRain.toFixed(1)} mm.`
  const recommendations = [
    recommendation(
      'irrigation',
      'Irrigation',
      'droplet',
      rainExpected || currentRain > 0 ? 'avoid' : hot ? 'caution' : 'suitable',
      rainExpected || currentRain > 0
        ? 'Check soil moisture before irrigating. The forecast indicates rainfall, so extra irrigation may be unnecessary.'
        : hot
          ? 'Check soil moisture and consider irrigating during cooler hours if the soil is dry.'
          : 'Check soil moisture and irrigate at the roots only when needed.',
      'The recommendation uses current rainfall, forecast rainfall, and temperature.',
      rainEvidence,
    ),
    recommendation(
      'fertilizer',
      'Fertilizer application',
      'sprout',
      rainExpected || currentRain > 0 ? 'avoid' : hot ? 'caution' : 'suitable',
      rainExpected || currentRain > 0
        ? 'Avoid fertilizer application immediately before rain to reduce runoff. Follow crop-stage and product guidance.'
        : 'Check field conditions and follow crop-stage and product-label guidance before applying fertilizer.',
      'Rainfall is considered before recommending fertilizer application.',
      rainEvidence,
    ),
    recommendation(
      'spraying',
      'Pesticide spraying',
      'weather',
      rainExpected || strongWind ? 'avoid' : humid ? 'caution' : 'suitable',
      rainExpected || strongWind
        ? 'Do not spray immediately before rain or in strong wind. Recheck local conditions and product directions.'
        : humid
          ? 'Humidity is elevated. Check leaf dryness and product directions before spraying.'
          : 'Conditions appear suitable, but check leaf dryness, wind, and product directions before spraying.',
      'Rain and wind are considered before spraying.',
      `Current wind: ${currentWind.toFixed(1)} m/s; forecast maximum wind: ${forecastWind === null ? 'not available' : `${forecastWind.toFixed(1)} m/s`}. ${rainEvidence}`,
    ),
    recommendation(
      'inspection',
      'Crop inspection',
      'leaf',
      humid || rainExpected ? 'caution' : 'suitable',
      humid || rainExpected
        ? 'Inspect leaves and stems for visible changes after humid or rainy conditions. Weather alone cannot confirm a disease.'
        : 'Inspect crops regularly for visible pests or symptoms and record changes.',
      'Humidity and rainfall are used as inspection prompts, not a disease diagnosis.',
      `Current humidity: ${humidity === null ? 'not available' : `${humidity}%`}. ${rainEvidence}`,
    ),
    recommendation(
      'field-activities',
      'Field activities',
      'wind',
      rainExpected || strongWind ? 'avoid' : hot ? 'caution' : 'suitable',
      rainExpected || strongWind
        ? 'Postpone exposed field work if rain or strong wind is expected.'
        : hot
          ? 'Plan exposed field work for cooler hours and take heat-safety precautions.'
          : 'Conditions appear suitable for routine field work, subject to local field checks.',
      'The recommendation considers rain, wind, and temperature.',
      `Current temperature: ${currentTemperature === null ? 'not available' : `${currentTemperature.toFixed(1)}°C`}; forecast high: ${forecastHigh === null ? 'not available' : `${forecastHigh.toFixed(1)}°C`}; forecast low: ${forecastLow === null ? 'not available' : `${forecastLow.toFixed(1)}°C`}.`,
    ),
  ]

  const cropGuidance = {
    Tomato: 'For tomato, inspect lower leaves and stems after humid or rainy periods. Weather data is a prompt, not a disease diagnosis.',
    Potato: 'For potato, check drainage and inspect foliage and tubers for visible changes after rain or cold periods.',
    Cotton: 'For cotton, check soil moisture and wind before field work or spraying; adjust activity to the crop stage.',
  }
  recommendations.push(recommendation(
    'crop-specific',
    `${crop} crop guidance`,
    'sprout',
    cold ? 'caution' : 'suitable',
    cropGuidance[crop],
    `The crop-specific prompt is based on ${crop} field considerations and the current weather/forecast.`,
    `Temperature: ${currentTemperature === null ? 'not available' : `${currentTemperature.toFixed(1)}°C`}; forecast rain: ${expectedRain.toFixed(1)} mm in 24 hours.`,
  ))

  return recommendations
}

export async function getWeatherData(location = 'Pune', options = {}) {
  if (typeof location !== 'string' || !location.trim()) {
    throw new ApiError(400, 'Provide a village or city name in the location query parameter.', 'INVALID_LOCATION')
  }

  const normalizedLocation = location.trim()
  const crop = normalizeCrop(options.crop)
  const forceRefresh = options.forceRefresh === true
  const cacheKey = `${normalizedLocation.toLocaleLowerCase()}|${crop.toLocaleLowerCase()}`
  const cached = getCachedWeather(cacheKey, forceRefresh)
  if (cached) return cached

  if (!config.hasWeatherKey) {
    throw new ApiError(503, 'Weather service is not configured. Set WEATHER_API_KEY.', 'WEATHER_KEY_NOT_CONFIGURED')
  }

  try {
    const { default: fetch } = await import('node-fetch')
    const [currentRaw, forecastRaw] = await Promise.all([
      fetchWeather('weather', normalizedLocation, fetch),
      fetchWeather('forecast', normalizedLocation, fetch),
    ])
    const mappedCurrent = mapCurrentWeather(currentRaw)
    const mappedForecast = mapForecast(
      forecastRaw,
      numberOrNull(forecastRaw?.city?.timezone) ?? mappedCurrent.timezoneOffsetSeconds,
    )
    const dailyForecast = aggregateDailyForecast(mappedForecast)
    const alerts = generateWeatherAlerts(mappedCurrent, mappedForecast, dailyForecast)
    const agriculturalRecommendations = generateAgriculturalRecommendations(
      mappedCurrent,
      mappedForecast,
      dailyForecast,
      crop,
    )
    const data = {
      available: true,
      location: mappedCurrent.legacy.location,
      temperature: mappedCurrent.legacy.temperature,
      feelsLike: mappedCurrent.legacy.feelsLike,
      humidity: mappedCurrent.legacy.humidity,
      windSpeed: mappedCurrent.legacy.windSpeed,
      condition: mappedCurrent.legacy.condition,
      rainfall: mappedCurrent.legacy.rainfall,
      current: {
        location: mappedCurrent.location,
        latitude: mappedCurrent.latitude,
        longitude: mappedCurrent.longitude,
        temperatureC: mappedCurrent.temperatureC,
        feelsLikeC: mappedCurrent.feelsLikeC,
        minimumTemperatureC: mappedCurrent.minimumTemperatureC,
        maximumTemperatureC: mappedCurrent.maximumTemperatureC,
        humidityPercent: mappedCurrent.humidityPercent,
        pressureHpa: mappedCurrent.pressureHpa,
        windSpeedMps: mappedCurrent.windSpeedMps,
        windDirectionDegrees: mappedCurrent.windDirectionDegrees,
        cloudCoveragePercent: mappedCurrent.cloudCoveragePercent,
        description: mappedCurrent.description,
        icon: mappedCurrent.icon,
        rainfallMm: mappedCurrent.rainfallMm,
        visibilityMeters: mappedCurrent.visibilityMeters,
      },
      forecast: mappedForecast,
      dailyForecast,
      alerts,
      agriculturalRecommendations,
      crop,
      provider: 'OpenWeatherMap',
      updatedAt: new Date().toISOString(),
    }

    cacheWeather(cacheKey, data)
    return data
  } catch (error) {
    if (error instanceof ApiError) throw error
    throw new ApiError(502, 'Could not retrieve weather data.', 'WEATHER_FETCH_FAILED')
  }
}
