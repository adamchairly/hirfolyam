import { lazy, Suspense, useEffect, useMemo, useState } from 'react'

import type { ExchangeRatePoint } from '@/components/exchange-rate-chart'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useExchangeRateHistory } from '@/hooks/use-exchange-rate-history'
import type { HistoricalExchangeRate } from '@/types/exchange-rate'

// The chart library loads only on this page.
const ExchangeRateChart = lazy(async () => {
  const { ExchangeRateChart: Chart } = await import('@/components/exchange-rate-chart')

  return { default: Chart }
})

interface ChartRange {
  label: string
  // Counted in working days, the days with a rate.
  days?: number
  months?: number
}

const ranges: ChartRange[] = [
  { label: '5 nap', days: 5 },
  { label: '1 hónap', months: 1 },
  { label: '6 hónap', months: 6 },
  { label: '1 év', months: 12 },
  { label: '5 év', months: 60 },
]

interface ChartCurrency {
  key: Exclude<keyof HistoricalExchangeRate, 'date'>
  label: string
  fractionDigits?: number
}

const currencies: ChartCurrency[] = [
  { key: 'eur', label: 'EUR/HUF' },
  { key: 'usd', label: 'USD/HUF' },
  { key: 'rsd', label: 'RSD/HUF', fractionDigits: 4 },
  { key: 'ron', label: 'RON/HUF' },
]

const defaultRange = ranges[1]
// min-w-0 lets a grid cell shrink below the width of the drawn chart, so the chart follows the page width.
const cardClassName = 'min-w-0 rounded-md bg-neutral-900 p-4 sm:p-6'
const ecbUrl = 'https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/index.en.html'
// The ECB has no dinar rate, so RSD/HUF divides the ECB forint rate by the euro rate of the National Bank of Serbia.
const nbsUrl = 'https://webappcenter.nbs.rs/ExchangeRateWebApp/ExchangeRate/CurrentMiddleRate'
const sourceLinkClassName = 'transition-colors hover:text-neutral-300'

// Starts with the rate in effect on the first day, so a range opening on a weekend still has its starting rate.
function getRangeRates(rates: HistoricalExchangeRate[], range: ChartRange): HistoricalExchangeRate[] {
  if (range.days !== undefined || rates.length === 0) {
    return rates.slice(-(range.days ?? 0))
  }

  const start = new Date(`${rates[rates.length - 1].date}T12:00:00Z`)

  start.setUTCMonth(start.getUTCMonth() - (range.months ?? 0))

  const startDate = start.toISOString().slice(0, 10)
  const startIndex = rates.findLastIndex((rate) => rate.date <= startDate)

  return rates.slice(Math.max(startIndex, 0))
}

function toPoints(rates: HistoricalExchangeRate[], currency: ChartCurrency['key']): ExchangeRatePoint[] {
  return rates.map((rate) => ({ date: rate.date, rate: rate[currency] }))
}

export function RatesPage() {
  const { rates, hasError, retry } = useExchangeRateHistory()
  const [range, setRange] = useState(defaultRange)
  const rangeRates = useMemo(() => (rates ? getRangeRates(rates, range) : []), [rates, range])
  const charts = useMemo(
    () => currencies.map((currency) => ({ ...currency, points: toPoints(rangeRates, currency.key) })),
    [rangeRates],
  )

  useEffect(() => {
    document.title = 'Árfolyamok | hírfolyam'
  }, [])

  return (
    <>
      {/* The charts name the rates, so only screen readers read out the title. */}
      <h1 className="sr-only">
        Árfolyamok
      </h1>

      <div className="flex justify-center pt-6">
        <div
          role="group"
          aria-label="Időszak"
          className="inline-flex max-w-full items-center gap-0.5 overflow-x-auto rounded-md bg-neutral-900/35 p-0.5"
        >
          {ranges.map((option) => (
            <button
              key={option.label}
              type="button"
              aria-pressed={range === option}
              className="inline-flex h-7 shrink-0 items-center rounded-[4px] px-2.5 text-xs font-medium whitespace-nowrap text-neutral-500 outline-none transition-colors hover:text-neutral-200 focus-visible:ring-2 focus-visible:ring-ring/50 aria-pressed:bg-neutral-900 aria-pressed:text-neutral-50"
              onClick={() => {
                setRange(option)
              }}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6">
        {rangeRates.length > 0 && (
          <Suspense fallback={<ChartsSkeleton />}>
            <div className="grid gap-4 lg:grid-cols-2">
              {charts.map((chart) => (
                <section key={chart.key} className={cardClassName}>
                  <ExchangeRateChart label={chart.label} points={chart.points} fractionDigits={chart.fractionDigits} />
                </section>
              ))}
            </div>
          </Suspense>
        )}

        {rates && rangeRates.length === 0 && (
          <p role="status" className="py-12 text-center text-neutral-400">
            Még nincs árfolyamadat.
          </p>
        )}

        {!rates && !hasError && <ChartsSkeleton />}

        {!rates && hasError && (
          <div className="space-y-4 py-12 text-center">
            <p role="alert" className="text-neutral-300">Az árfolyamok most nem elérhetők.</p>
            <Button variant="outline" onClick={retry}>Újrapróbálom</Button>
          </div>
        )}
      </div>

      <p className="mt-6 text-center text-[11px] text-neutral-500">
        Forrás:
        {' '}
        <a href={ecbUrl} target="_blank" rel="noopener noreferrer" className={sourceLinkClassName}>
          Európai Központi Bank
        </a>
        ,
        {' '}
        <a href={nbsUrl} target="_blank" rel="noopener noreferrer" className={sourceLinkClassName}>
          Szerb Nemzeti Bank
        </a>
      </p>
    </>
  )
}

function ChartsSkeleton() {
  return (
    <div role="status" className="grid gap-4 lg:grid-cols-2">
      <span className="sr-only">Árfolyamok betöltése…</span>
      {currencies.map(({ key }) => (
        <div key={key} aria-hidden="true" className={cardClassName}>
          <Skeleton className="h-4 w-16" />
          <Skeleton className="mt-2 h-8 w-40" />
          <Skeleton className="mt-4 h-[240px] w-full" />
        </div>
      ))}
    </div>
  )
}
