// The forint value of one euro and one dollar on a working day
export interface DailyExchangeRate {
  date: string
  eur: number
  usd: number
}

// The charts also show the forint value of one leu and one dinar.
export interface HistoricalExchangeRate extends DailyExchangeRate {
  ron: number
  rsd: number
}

export interface ExchangeRatesResponse {
  current: DailyExchangeRate | null
  previous: DailyExchangeRate | null
}

export interface ExchangeRateHistoryResponse {
  items: HistoricalExchangeRate[]
}
