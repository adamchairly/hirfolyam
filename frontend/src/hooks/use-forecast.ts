import { useEffect, useState } from 'react'

import { getForecast, type Forecast } from '@/lib/forecast'
import type { WeatherPlace } from '@/lib/weather-place'

interface PlaceForecast {
  place: WeatherPlace
  forecast: Forecast | null
  hasError: boolean
}

// Asks again every minute and when the tab comes back. The request answers from its cache while it is fresh.
export function useForecast(place: WeatherPlace) {
  const [result, setResult] = useState<PlaceForecast | null>(null)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let disposed = false
    let loading = false

    async function refresh() {
      if (document.hidden || loading) {
        return
      }

      loading = true

      try {
        const forecast = await getForecast(place)

        if (!disposed) {
          setResult({ place, forecast, hasError: false })
        }
      } catch {
        // Keeps the last forecast of the same place, so a failed refresh does not empty the page.
        if (!disposed) {
          setResult((current) => ({
            place,
            forecast: current?.place === place ? current.forecast : null,
            hasError: true,
          }))
        }
      } finally {
        loading = false
      }
    }

    void refresh()

    const timer = window.setInterval(() => {
      void refresh()
    }, 60_000)

    document.addEventListener('visibilitychange', refresh)
    window.addEventListener('online', refresh)

    return () => {
      disposed = true
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', refresh)
      window.removeEventListener('online', refresh)
    }
  }, [place, attempt])

  // A forecast for another place is not shown, not even while the new one loads.
  const current = result?.place === place ? result : null

  return {
    forecast: current?.forecast ?? null,
    isLoading: current === null,
    hasError: current?.hasError ?? false,
    retry: () => {
      setAttempt((value) => value + 1)
    },
  }
}
