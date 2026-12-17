import request from 'supertest'
import { jest } from '@jest/globals'

process.env.WEATHER_API_KEY = 'weather-test-key'

jest.unstable_mockModule('node-fetch', () => ({
  default: jest.fn(),
}))

const { default: mockedFetch } = await import('node-fetch')
const { default: app } = await import('../src/app.js')

const currentWeather = {
  name: 'Test Village',
  sys: { country: 'IN' },
  coord: { lat: 18.52, lon: 73.85 },
  main: {
    temp: 24.5,
    feels_like: 25.2,
    temp_min: 23,
    temp_max: 27,
    humidity: 72,
    pressure: 1008,
  },
  wind: { speed: 2.5, deg: 180 },
  clouds: { all: 35 },
  weather: [{ description: 'light rain', icon: '10d' }],
  rain: { '1h': 0.4, '3h': 1.2 },
  visibility: 9000,
}

const forecast = {
  list: [
    {
      dt: 1_800_000_000,
      main: { temp: 22.1, feels_like: 21.8, humidity: 80 },
      wind: { speed: 3.1 },
      clouds: { all: 45 },
      weather: [{ description: 'moderate rain', icon: '10n' }],
      rain: { '3h': 2.4 },
    },
  ],
}

function response(body, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: jest.fn().mockResolvedValue(body),
  }
}

function mockSuccessfulWeather(current = currentWeather, future = forecast) {
  mockedFetch.mockImplementation((url) => {
    if (new URL(url).pathname.endsWith('/forecast')) return Promise.resolve(response(future))
    return Promise.resolve(response(current))
  })
}

describe('GET /api/v1/weather', () => {
  afterEach(() => mockedFetch.mockReset())

  it('returns current conditions and the 5-day/3-hour forecast in metric units', async () => {
    mockSuccessfulWeather()

    const res = await request(app).get('/api/v1/weather?location=Test%20Village')

    expect(res.status).toBe(200)
    expect(res.body.success).toBe(true)
    expect(res.body.data.current).toMatchObject({
      location: { name: 'Test Village', country: 'IN' },
      latitude: 18.52,
      longitude: 73.85,
      temperatureC: 24.5,
      feelsLikeC: 25.2,
      minimumTemperatureC: 23,
      maximumTemperatureC: 27,
      humidityPercent: 72,
      pressureHpa: 1008,
      windSpeedMps: 2.5,
      windDirectionDegrees: 180,
      cloudCoveragePercent: 35,
      description: 'light rain',
      icon: '10d',
      rainfallMm: { oneHour: 0.4, threeHour: 1.2 },
      visibilityMeters: 9000,
    })
    expect(res.body.data.forecast[0]).toMatchObject({
      dateTime: new Date(1_800_000_000 * 1000).toISOString(),
      temperatureC: 22.1,
      feelsLikeC: 21.8,
      humidityPercent: 80,
      rainfallMm: { threeHour: 2.4 },
      windSpeedMps: 3.1,
      cloudCoveragePercent: 45,
      description: 'moderate rain',
      icon: '10n',
    })
    expect(res.body.data).not.toHaveProperty('diseaseRisk')
    expect(mockedFetch).toHaveBeenCalledTimes(2)
    for (const [url] of mockedFetch.mock.calls) {
      const requestUrl = new URL(url)
      expect(requestUrl.searchParams.get('units')).toBe('metric')
      expect(requestUrl.searchParams.get('appid')).toBe('weather-test-key')
    }
  })

  it('represents unreported rainfall as null instead of zero', async () => {
    const dryCurrent = { ...currentWeather }
    delete dryCurrent.rain
    const dryForecast = {
      list: [{ ...forecast.list[0], rain: undefined }],
    }
    mockSuccessfulWeather(dryCurrent, dryForecast)

    const res = await request(app).get('/api/v1/weather?location=Dry%20Village')

    expect(res.status).toBe(200)
    expect(res.body.data.current.rainfallMm).toEqual({ oneHour: null, threeHour: null })
    expect(res.body.data.forecast[0].rainfallMm).toEqual({ threeHour: null })
    expect(res.body.data.rainfall).toBeNull()
  })

  it('caches current and forecast data for five minutes without exposing cache mutations', async () => {
    mockSuccessfulWeather()

    const first = await request(app).get('/api/v1/weather?location=Cached%20Village')
    first.body.data.current.temperatureC = -100
    const second = await request(app).get('/api/v1/weather?location=Cached%20Village')

    expect(first.status).toBe(200)
    expect(second.status).toBe(200)
    expect(second.body.data.current.temperatureC).toBe(24.5)
    expect(mockedFetch).toHaveBeenCalledTimes(2)
  })

  it('aggregates 3-hour entries into a daily summary', async () => {
    const entries = [
      {
        dt: 1_800_000_000,
        main: { temp: 22, temp_min: 21, temp_max: 23, humidity: 70 },
        wind: { speed: 2 },
        clouds: { all: 20 },
        weather: [{ description: 'clear sky', icon: '01d' }],
        rain: { '3h': 1.5 },
      },
      {
        dt: 1_800_010_800,
        main: { temp: 27, temp_min: 26, temp_max: 28, humidity: 80 },
        wind: { speed: 6 },
        clouds: { all: 40 },
        weather: [{ description: 'light rain', icon: '10d' }],
        rain: { '3h': 2.5 },
      },
    ]
    mockSuccessfulWeather(currentWeather, { list: entries })

    const res = await request(app).get('/api/v1/weather?location=Aggregation%20Village')

    expect(res.status).toBe(200)
    expect(res.body.data.dailyForecast[0]).toMatchObject({
      high: 28,
      low: 21,
      rainfallMm: 4,
      humidityPercent: 75,
      windSpeedMps: 6,
      cloudCoveragePercent: 30,
      condition: 'clear sky',
      entryCount: 2,
    })
  })

  it('generates alerts and transparent crop recommendations from forecast evidence', async () => {
    const alertForecast = {
      list: [{
        dt: 1_800_000_000,
        main: { temp: 36, temp_min: 9, temp_max: 36, humidity: 85 },
        wind: { speed: 11 },
        clouds: { all: 70 },
        weather: [{ description: 'heavy intensity rain', icon: '10d' }],
        rain: { '3h': 12 },
      }],
    }
    mockSuccessfulWeather(currentWeather, alertForecast)

    const res = await request(app).get(
      '/api/v1/weather?location=Alert%20Village&crop=Tomato',
    )

    expect(res.status).toBe(200)
    expect(res.body.data.alerts.map((alert) => alert.kind)).toEqual(
      expect.arrayContaining(['heavy-rain', 'high-temperature', 'low-temperature', 'strong-wind']),
    )
    expect(res.body.data.alerts[0]).toMatchObject({
      source: 'calculated',
      basis: 'OpenWeatherMap current and forecast data',
    })
    expect(res.body.data.agriculturalRecommendations).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          key: 'crop-specific',
          title: 'Tomato crop guidance',
          source: 'calculated',
        }),
      ]),
    )
  })

  it('bypasses cached weather when refresh=true', async () => {
    mockSuccessfulWeather()

    await request(app).get('/api/v1/weather?location=Refresh%20Village')
    const res = await request(app).get(
      '/api/v1/weather?location=Refresh%20Village&refresh=true',
    )

    expect(res.status).toBe(200)
    expect(mockedFetch).toHaveBeenCalledTimes(4)
  })

  it('rejects invalid locations with a useful 404 response', async () => {
    mockedFetch.mockResolvedValue(response({ message: 'city not found' }, 404))

    const res = await request(app).get('/api/v1/weather?location=NotARealVillage')

    expect(res.status).toBe(404)
    expect(res.body).toMatchObject({
      success: false,
      message: 'Location not found. Check the village or city name.',
      code: 'LOCATION_NOT_FOUND',
    })
  })

  it('returns a rate-limit error when OpenWeatherMap responds with 429', async () => {
    mockedFetch.mockImplementation((url) => {
      if (new URL(url).pathname.endsWith('/forecast')) return Promise.resolve(response(forecast))
      return Promise.resolve(response({ message: 'too many requests' }, 429))
    })

    const res = await request(app).get('/api/v1/weather?location=Rate%20Limited%20Village')

    expect(res.status).toBe(429)
    expect(res.body.code).toBe('WEATHER_RATE_LIMITED')
  })

  it('returns a useful error when the provider cannot be reached', async () => {
    mockedFetch.mockRejectedValue(new Error('socket hang up'))

    const res = await request(app).get('/api/v1/weather?location=Offline%20Village')

    expect(res.status).toBe(502)
    expect(res.body).toMatchObject({
      success: false,
      message: 'Could not connect to the weather provider.',
      code: 'WEATHER_NETWORK_ERROR',
    })
  })

  it('rejects missing location values instead of making a malformed request', async () => {
    const res = await request(app).get('/api/v1/weather?location=')

    expect(res.status).toBe(400)
    expect(res.body.code).toBe('INVALID_LOCATION')
    expect(mockedFetch).not.toHaveBeenCalled()
  })

  it('returns a configuration error when WEATHER_API_KEY is missing', async () => {
    const originalKey = process.env.WEATHER_API_KEY
    process.env.WEATHER_API_KEY = ''

    try {
      await jest.isolateModulesAsync(async () => {
        const { getWeatherData } = await import('../src/services/weather.service.js')
        await expect(getWeatherData('No Key Village')).rejects.toMatchObject({
          statusCode: 503,
          code: 'WEATHER_KEY_NOT_CONFIGURED',
        })
      })
    } finally {
      process.env.WEATHER_API_KEY = originalKey
    }
  })
})
