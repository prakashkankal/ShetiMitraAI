import { config } from '../config/env.js'
import { ApiError } from '../utils/ApiError.js'

const cache = new Map()
const CACHE_TTL_MS = 5 * 60 * 1000
const MAX_CACHE_ENTRIES = 100
const API_BASE_URL = 'https://api.openweathermap.org/data/2.5'
const REQUEST_TIMEOUT_MS = 10_000

function numberOrNull(value) {
  return typeof value === 'number' && Number.isFinite(value) ? value : null
}

function clone(value) {
  return JSON.parse(JSON.stringify(value))
}

function getCachedWeather(cacheKey) {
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

function mapForecast(raw) {
  if (!raw || !Array.isArray(raw.list)) {
    throw new ApiError(502, 'The weather provider returned an invalid forecast.', 'WEATHER_INVALID_RESPONSE')
  }

  return raw.list.map((item) => {
    const weather = item.weather?.[0] || {}
    const timestamp = numberOrNull(item.dt)
    if (timestamp === null) {
      throw new ApiError(502, 'The weather provider returned an invalid forecast time.', 'WEATHER_INVALID_RESPONSE')
    }

    return {
      dateTime: new Date(timestamp * 1000).toISOString(),
      temperatureC: numberOrNull(item.main?.temp),
      feelsLikeC: numberOrNull(item.main?.feels_like),
      humidityPercent: numberOrNull(item.main?.humidity),
      rainfallMm: {
        threeHour: numberOrNull(item.rain?.['3h']),
      },
      windSpeedMps: numberOrNull(item.wind?.speed),
      cloudCoveragePercent: numberOrNull(item.clouds?.all),
      description: typeof weather.description === 'string' ? weather.description : '',
      icon: typeof weather.icon === 'string' ? weather.icon : null,
    }
  })
}

export async function getWeatherData(location = 'Pune') {
  if (typeof location !== 'string' || !location.trim()) {
    throw new ApiError(400, 'Provide a village or city name in the location query parameter.', 'INVALID_LOCATION')
  }

  const normalizedLocation = location.trim()
  const cacheKey = normalizedLocation.toLocaleLowerCase()
  const cached = getCachedWeather(cacheKey)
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
      forecast: mapForecast(forecastRaw),
      updatedAt: new Date().toISOString(),
    }

    cacheWeather(cacheKey, data)
    return data
  } catch (error) {
    if (error instanceof ApiError) throw error
    throw new ApiError(502, 'Could not retrieve weather data.', 'WEATHER_FETCH_FAILED')
  }
}
