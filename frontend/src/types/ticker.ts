export interface Ticker {
  id: number
  name: string
  // Missing for indices, they are measured in points.
  currency: string | null
  price: number
  previousClose: number
  time: string
}

export interface TickersResponse {
  items: Ticker[]
}
