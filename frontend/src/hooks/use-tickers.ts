import { useEffect, useState } from 'react'

import { getTickers } from '@/lib/api'
import type { Ticker } from '@/types/ticker'

// The server reads new prices every ten minutes.
const refreshInterval = 5 * 60_000

export function useTickers() {
  // Null until the first answer arrives.
  const [tickers, setTickers] = useState<Ticker[] | null>(null)

  useEffect(() => {
    const controller = new AbortController()

    let isPending = false

    async function loadTickers() {
      if (isPending || controller.signal.aborted) {
        return
      }

      isPending = true

      try {
        const response = await getTickers(controller.signal)

        if (!controller.signal.aborted) {
          setTickers(response.items)
        }
      } catch {
        // The tape is optional: a failed refresh keeps the last prices.
        if (!controller.signal.aborted) {
          setTickers((previous) => previous ?? [])
        }
      } finally {
        isPending = false
      }
    }

    void loadTickers()

    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        void loadTickers()
      }
    }, refreshInterval)

    function refreshOnVisible() {
      if (document.visibilityState === 'visible') {
        void loadTickers()
      }
    }

    document.addEventListener('visibilitychange', refreshOnVisible)

    return () => {
      controller.abort()
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', refreshOnVisible)
    }
  }, [])

  return tickers
}
