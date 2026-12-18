import { createCachedRequest } from '@/lib/cached-request'
import type { WeatherPlace } from '@/lib/weather-place'

export interface CurrentWeather {
  // Local time of the place, as YYYY-MM-DDTHH:MM.
  time: string
  temperature: number
  apparentTemperature: number | null
  humidity: number | null
  windSpeed: number | null
  code: number
  isDay: boolean
}

export interface HourlyForecast {
  // Local time of the place, as YYYY-MM-DDTHH:MM.
  time: string
  temperature: number
  precipitation: number | null
  precipitationProbability: number | null
  windSpeed: number | null
  code: number
  isDay: boolean
}

export interface DailyForecast {
  // Local date of the place, as YYYY-MM-DD.
  date: string
  minimum: number
  maximum: number
  precipitation: number | null
  // The strongest wind of the day.
  windSpeed: number | null
  sunrise: string | null
  sunset: string | null
  code: number
}

export interface Forecast {
  current: CurrentWeather
  // Every hour of today, the past ones too, for the chances of rain in each part of the day.
  todayHours: HourlyForecast[]
  // From the current hour on.
  hours: HourlyForecast[]
  // Today first.
  days: DailyForecast[]
  fetchedAt: number
}

type Values = Record<string, unknown>
type Series = Record<string, unknown[] | undefined>

interface ForecastResponse {
  current?: Values
  hourly?: Series
  daily?: Series
}

interface ForecastCache {
  place: string
  response: ForecastResponse
  fetchedAt: number
}

// The current hour and the 24 after it.
export const forecastHours = 25
export const forecastDays = 10
export const rainAlertHours = 6
export const rainAlertProbability = 40

// Enough to reach back to midnight.
const pastHours = 24
const cacheDuration = 15 * 60_000
const hourPattern = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/
const datePattern = /^\d{4}-\d{2}-\d{2}$/

const dayParts = [
  { label: 'Hajnalban', from: 0, to: 6 },
  { label: 'Délelőtt', from: 6, to: 12 },
  { label: 'Délután', from: 12, to: 18 },
  { label: 'Este', from: 18, to: 24 },
]

function invalid(): never {
  throw new Error('Invalid weather data.')
}

function readNumber(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : invalid()
}

function readOptionalNumber(value: unknown): number | null {
  return value === null || value === undefined ? null : readNumber(value)
}

function readCode(value: unknown): number {
  return typeof value === 'number' && Number.isInteger(value) ? value : invalid()
}

function readFlag(value: unknown): boolean {
  return value === 1 ? true : value === 0 ? false : invalid()
}

function readTime(value: unknown, pattern: RegExp): string {
  return typeof value === 'string' && pattern.test(value) ? value : invalid()
}

function readOptionalTime(value: unknown): string | null {
  return value === null || value === undefined ? null : readTime(value, hourPattern)
}

// Every series of a block has one value for each time step.
function readSeries(series: Series | undefined) {
  const times = Array.isArray(series?.time) && series.time.length > 0 ? series.time : invalid()

  return {
    times,
    column(name: string): unknown[] {
      const values = series?.[name]

      return Array.isArray(values) && values.length === times.length ? values : invalid()
    },
  }
}

function parseCurrent(current: Values | undefined): CurrentWeather {
  if (!current) {
    return invalid()
  }

  return {
    time: readTime(current.time, hourPattern),
    temperature: readNumber(current.temperature_2m),
    apparentTemperature: readOptionalNumber(current.apparent_temperature),
    humidity: readOptionalNumber(current.relative_humidity_2m),
    windSpeed: readOptionalNumber(current.wind_speed_10m),
    code: readCode(current.weather_code),
    isDay: readFlag(current.is_day),
  }
}

function parseHours(hourly: Series | undefined): HourlyForecast[] {
  const { times, column } = readSeries(hourly)
  const temperature = column('temperature_2m')
  const precipitation = column('precipitation')
  const precipitationProbability = column('precipitation_probability')
  const windSpeed = column('wind_speed_10m')
  const code = column('weather_code')
  const isDay = column('is_day')

  return times.map((time, index) => ({
    time: readTime(time, hourPattern),
    temperature: readNumber(temperature[index]),
    precipitation: readOptionalNumber(precipitation[index]),
    precipitationProbability: readOptionalNumber(precipitationProbability[index]),
    windSpeed: readOptionalNumber(windSpeed[index]),
    code: readCode(code[index]),
    isDay: readFlag(isDay[index]),
  }))
}

function parseDays(daily: Series | undefined): DailyForecast[] {
  const { times, column } = readSeries(daily)
  const minimum = column('temperature_2m_min')
  const maximum = column('temperature_2m_max')
  const precipitation = column('precipitation_sum')
  const windSpeed = column('wind_speed_10m_max')
  const sunrise = column('sunrise')
  const sunset = column('sunset')
  const code = column('weather_code')

  return times.map((date, index) => {
    const day = {
      date: readTime(date, datePattern),
      minimum: readNumber(minimum[index]),
      maximum: readNumber(maximum[index]),
      precipitation: readOptionalNumber(precipitation[index]),
      windSpeed: readOptionalNumber(windSpeed[index]),
      sunrise: readOptionalTime(sunrise[index]),
      sunset: readOptionalTime(sunset[index]),
      code: readCode(code[index]),
    }

    return day.minimum > day.maximum ? invalid() : day
  })
}

function parseForecast(response: ForecastResponse | null | undefined, fetchedAt: number): Forecast {
  const current = parseCurrent(response?.current)
  const hours = parseHours(response?.hourly)
  const days = parseDays(response?.daily)
  // The times share one format, so they compare as text.
  const currentHour = current.time.slice(0, 13)
  const today = days[0].date

  return {
    current,
    todayHours: hours.filter((hour) => hour.time.startsWith(`${today}T`)),
    hours: hours.filter((hour) => hour.time.slice(0, 13) >= currentHour).slice(0, forecastHours),
    days,
    fetchedAt,
  }
}

// The forecasts are the same within about a kilometre.
function getPlaceKey(place: WeatherPlace): string {
  return `${place.latitude.toFixed(2)},${place.longitude.toFixed(2)}`
}

function isFresh(fetchedAt: unknown): fetchedAt is number {
  if (typeof fetchedAt !== 'number') {
    return false
  }

  const age = Date.now() - fetchedAt

  return Number.isFinite(age) && age >= 0 && age < cacheDuration
}

async function requestForecast(place: WeatherPlace): Promise<ForecastResponse> {
  const query = new URLSearchParams({
    latitude: place.latitude.toFixed(2),
    longitude: place.longitude.toFixed(2),
    // The times come in the local time of the place.
    timezone: 'auto',
    current: [
      'temperature_2m',
      'apparent_temperature',
      'relative_humidity_2m',
      'wind_speed_10m',
      'weather_code',
      'is_day',
    ].join(','),
    hourly: [
      'temperature_2m',
      'precipitation',
      'precipitation_probability',
      'wind_speed_10m',
      'weather_code',
      'is_day',
    ].join(','),
    daily: [
      'temperature_2m_min',
      'temperature_2m_max',
      'precipitation_sum',
      'wind_speed_10m_max',
      'sunrise',
      'sunset',
      'weather_code',
    ].join(','),
    // Both counted from the current hour.
    past_hours: String(pastHours),
    forecast_hours: String(forecastHours),
    forecast_days: String(forecastDays),
  })

  const response = await fetch(`https://api.open-meteo.com/v1/forecast?${query}`, {
    signal: AbortSignal.timeout(10_000),
    credentials: 'omit',
    referrerPolicy: 'no-referrer',
  })

  if (!response.ok) {
    throw new Error('Weather request failed.')
  }

  return response.json() as Promise<ForecastResponse>
}

// The header widget and the weather page share one forecast, so a page change asks nothing new.
export const getForecast = createCachedRequest<[WeatherPlace], Forecast, ForecastCache>({
  storageKey: 'hirfolyam:weather:forecast:v3',
  readCache: (cache, place) => (
    cache.place === getPlaceKey(place) && isFresh(cache.fetchedAt)
      ? parseForecast(cache.response, cache.fetchedAt)
      : null
  ),
  async fetchValue(place) {
    const response = await requestForecast(place)
    const fetchedAt = Date.now()

    return {
      value: parseForecast(response, fetchedAt),
      cache: { place: getPlaceKey(place), response, fetchedAt },
    }
  },
})

// The highest chance of rain in the next hours, when it is worth an umbrella.
export function getRainChance(forecast: Forecast): number | null {
  const probabilities = forecast.hours
    .slice(0, rainAlertHours)
    .flatMap((hour) => (hour.precipitationProbability === null ? [] : [hour.precipitationProbability]))
  const highest = Math.max(...probabilities)

  return highest >= rainAlertProbability ? Math.round(highest) : null
}

// The highest chance of rain at dawn, in the morning, in the afternoon and in the evening of today,
// and whether each part is over at the local time of the place.
export function getDayPartChances(todayHours: HourlyForecast[], currentTime: string) {
  const currentClock = Number(currentTime.slice(11, 13))

  return dayParts.map((part) => {
    const chances = todayHours.flatMap((hour) => {
      const clock = Number(hour.time.slice(11, 13))

      return clock >= part.from && clock < part.to && hour.precipitationProbability !== null
        ? [hour.precipitationProbability]
        : []
    })

    return {
      label: part.label,
      chance: chances.length > 0 ? Math.round(Math.max(...chances)) : null,
      isPast: currentClock >= part.to,
    }
  })
}
