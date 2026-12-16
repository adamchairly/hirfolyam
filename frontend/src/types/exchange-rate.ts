// The forint value of one euro and one dollar on a working day
export interface DailyExchangeRate {
  date: string
  eur: number
  usd: number
}

export interface ExchangeRatesResponse {
  current: DailyExchangeRate | null
  previous: DailyExchangeRate | null
}

export interface ExchangeRateHistoryResponse {
  items: DailyExchangeRate[]
}
