import { getWeatherData } from '../services/weather.service.js'
import { ApiError } from '../utils/ApiError.js'
import { ApiResponse } from '../utils/ApiResponse.js'
import { asyncHandler } from '../utils/asyncHandler.js'

export const getWeather = asyncHandler(async (req, res) => {
  const location = req.query.location === undefined ? 'Pune' : req.query.location
  if (typeof location !== 'string' || !location.trim()) {
    throw new ApiError(400, 'Provide a village or city name in the location query parameter.', 'INVALID_LOCATION')
  }

  const crop = req.query.crop === undefined ? 'Tomato' : req.query.crop
  if (
    typeof crop !== 'string'
    || !['Tomato', 'Potato', 'Cotton'].some((value) => value.toLowerCase() === crop.trim().toLowerCase())
  ) {
    throw new ApiError(400, 'Crop must be Tomato, Potato, or Cotton.', 'INVALID_CROP')
  }

  const refresh = req.query.refresh === undefined ? 'false' : req.query.refresh
  if (refresh !== 'true' && refresh !== 'false') {
    throw new ApiError(400, 'Refresh must be true or false.', 'INVALID_REFRESH')
  }

  const data = await getWeatherData(location, {
    crop,
    forceRefresh: refresh === 'true',
  })
  return res.json(new ApiResponse(200, 'Weather data retrieved', data))
})
