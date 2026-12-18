import { useEffect, useState } from 'react'

import { getExchangeRateHistory } from '@/lib/exchange-rates'
import type { HistoricalExchangeRate } from '@/types/exchange-rate'

export function useExchangeRateHistory() {
  const [rates, setRates] = useState<HistoricalExchangeRate[] | null>(null)
  const [hasError, setHasError] = useState(false)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let disposed = false

    getExchangeRateHistory().then(
      (history) => {
        if (!disposed) {
          setRates(history)
          setHasError(false)
        }
      },
      () => {
        if (!disposed) {
          setHasError(true)
        }
      },
    )

    return () => {
      disposed = true
    }
  }, [attempt])

  return {
    rates,
    hasError,
    retry: () => {
      setHasError(false)
      setAttempt((current) => current + 1)
    },
  }
}
