import { getWeatherData } from '../services/weather.service.js'
import { ApiError } from '../utils/ApiError.js'
import { ApiResponse } from '../utils/ApiResponse.js'
import { asyncHandler } from '../utils/asyncHandler.js'

export const getWeather = asyncHandler(async (req, res) => {
  const location = req.query.location === undefined ? 'Pune' : req.query.location
  if (typeof location !== 'string' || !location.trim()) {
    throw new ApiError(400, 'Provide a village or city name in the location query parameter.', 'INVALID_LOCATION')
  }

  const data = await getWeatherData(location)
  return res.json(new ApiResponse(200, 'Weather data retrieved', data))
})
