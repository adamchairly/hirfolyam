import { getExchangeRateHistory as requestHistory, getExchangeRates as requestExchangeRates } from '@/lib/api'
import { createCachedRequest } from '@/lib/cached-request'
import type { DailyExchangeRate, ExchangeRatesResponse, HistoricalExchangeRate } from '@/types/exchange-rate'

export interface ExchangeRates extends DailyExchangeRate {
  previous: DailyExchangeRate | null
}

interface ExchangeRatesCache {
  response: ExchangeRatesResponse
  fetchedAt: number
}

// The backend checks for new rates every hour, and the ECB publishes them once a working day.
const cacheDuration = 15 * 60_000
const datePattern = /^\d{4}-\d{2}-\d{2}$/

function isPositive(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0
}

function isDailyRate(value: unknown): value is DailyExchangeRate {
  if (typeof value !== 'object' || value === null) {
    return false
  }

  const { date, eur, usd } = value as Partial<DailyExchangeRate>

  return typeof date === 'string' && datePattern.test(date) && isPositive(eur) && isPositive(usd)
}

function isHistoricalRate(value: unknown): value is HistoricalExchangeRate {
  if (!isDailyRate(value)) {
    return false
  }

  const { ron, rsd } = value as Partial<HistoricalExchangeRate>

  return isPositive(ron) && isPositive(rsd)
}

function parseExchangeRates(response: ExchangeRatesResponse): ExchangeRates {
  const current = response?.current

  if (!isDailyRate(current)) {
    throw new Error('Invalid exchange rate data.')
  }

  const previous = isDailyRate(response.previous) && response.previous.date < current.date
    ? response.previous
    : null

  return {
    date: current.date,
    eur: current.eur,
    usd: current.usd,
    previous,
  }
}

function readCachedExchangeRates(cache: ExchangeRatesCache): ExchangeRates | null {
  const age = Date.now() - cache.fetchedAt

  if (typeof cache.fetchedAt !== 'number' || !Number.isFinite(age) || age < 0 || age >= cacheDuration) {
    return null
  }

  return parseExchangeRates(cache.response)
}

async function fetchExchangeRates() {
  const response = await requestExchangeRates()

  return {
    value: parseExchangeRates(response),
    cache: {
      response,
      fetchedAt: Date.now(),
    },
  }
}

export const getExchangeRates = createCachedRequest<[], ExchangeRates, ExchangeRatesCache>({
  storageKey: 'hirfolyam:exchange-rates:v3',
  readCache: readCachedExchangeRates,
  fetchValue: fetchExchangeRates,
})

let historyRequest: { promise: Promise<HistoricalExchangeRate[]>, fetchedAt: number } | null = null

// Loaded only for the charts, then kept in memory, oldest first.
export function getExchangeRateHistory(): Promise<HistoricalExchangeRate[]> {
  if (historyRequest && Date.now() - historyRequest.fetchedAt < cacheDuration) {
    return historyRequest.promise
  }

  const promise = requestHistory().then((response) => {
    if (!Array.isArray(response?.items)) {
      throw new Error('Invalid exchange rate data.')
    }

    return response.items
      .filter(isHistoricalRate)
      .toSorted((first, second) => first.date.localeCompare(second.date))
  })

  historyRequest = { promise, fetchedAt: Date.now() }
  promise.catch(() => {
    if (historyRequest?.promise === promise) {
      historyRequest = null
    }
  })

  return promise
}
