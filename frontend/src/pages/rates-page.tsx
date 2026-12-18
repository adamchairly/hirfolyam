import { lazy, Suspense, useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'

import { CurrencyTiles, CurrencyTilesSkeleton } from '@/components/currency-tiles'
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
  // A currency worth only a few forints needs more decimals to show its moves.
  fractionDigits: number
}

const currencies: ChartCurrency[] = [
  { key: 'eur', label: 'EUR/HUF', fractionDigits: 2 },
  { key: 'usd', label: 'USD/HUF', fractionDigits: 2 },
  { key: 'rsd', label: 'RSD/HUF', fractionDigits: 4 },
  { key: 'ron', label: 'RON/HUF', fractionDigits: 2 },
]

const defaultRange = ranges[1]
const defaultCurrency = currencies[0]
// The chosen currency is kept in the address, so a link opens the same chart. The default one leaves it out.
const currencyParam = 'currency'
// min-w-0 lets the box shrink below the width of the drawn chart, so the chart follows the page width.
const cardClassName = 'mt-2 min-w-0 rounded-md bg-neutral-900 p-4 sm:p-6'
const chartSkeletonClassName = 'h-60 w-full sm:h-80'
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

// The four rates as tiles that choose the currency, and one chart of the chosen currency under them.
export function RatesPage() {
  const { rates, hasError, retry } = useExchangeRateHistory()
  const [range, setRange] = useState(defaultRange)
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null)
  const [searchParams, setSearchParams] = useSearchParams()
  const currency = currencies.find((option) => option.key === searchParams.get(currencyParam)) ?? defaultCurrency
  const rangeRates = useMemo(() => (rates ? getRangeRates(rates, range) : []), [rates, range])
  const points = useMemo(() => toPoints(rangeRates, currency.key), [rangeRates, currency.key])
  // The tiles follow the cursor of the chart, and show the latest rates otherwise.
  const shownRates = rangeRates[hoveredIndex !== null && hoveredIndex < rangeRates.length ? hoveredIndex : rangeRates.length - 1]
  const tiles = shownRates
    ? currencies.map((option) => ({
      key: option.key,
      label: option.label,
      fractionDigits: option.fractionDigits,
      first: rangeRates[0][option.key],
      rate: shownRates[option.key],
    }))
    : []

  useEffect(() => {
    document.title = 'Árfolyamok | hírfolyam'
  }, [])

  function selectCurrency(key: string) {
    setSearchParams(key === defaultCurrency.key ? {} : { [currencyParam]: key }, { replace: true })
  }

  return (
    <>
      {/* The tiles name the rates, so only screen readers read out the title. */}
      <h1 className="sr-only">
        Árfolyamok
      </h1>

      {/* On the left, above the tiles it changes. Across the whole width on phones, so it is easy to tap. */}
      <div className="flex pt-6">
        <div
          role="group"
          aria-label="Időszak"
          className="grid w-full grid-cols-5 gap-0.5 rounded-md bg-neutral-900/35 p-0.5 sm:inline-flex sm:w-auto sm:items-center"
        >
          {ranges.map((option) => (
            <button
              key={option.label}
              type="button"
              aria-pressed={range === option}
              className="inline-flex h-7 items-center justify-center rounded-[4px] px-2.5 text-xs font-medium whitespace-nowrap text-neutral-500 outline-none transition-colors hover:text-neutral-200 focus-visible:ring-2 focus-visible:ring-ring/50 aria-pressed:bg-neutral-900 aria-pressed:text-neutral-50"
              onClick={() => {
                setRange(option)
              }}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4">
        {rangeRates.length > 0 && (
          <>
            <CurrencyTiles tiles={tiles} selectedKey={currency.key} onSelect={selectCurrency} />

            <div className={cardClassName}>
              <Suspense fallback={<Skeleton className={chartSkeletonClassName} />}>
                <ExchangeRateChart
                  label={currency.label}
                  points={points}
                  fractionDigits={currency.fractionDigits}
                  onHover={setHoveredIndex}
                />
              </Suspense>
            </div>
          </>
        )}

        {rates && rangeRates.length === 0 && (
          <p role="status" className="py-12 text-center text-neutral-400">
            Még nincs árfolyamadat.
          </p>
        )}

        {!rates && !hasError && <RatesSkeleton />}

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

function RatesSkeleton() {
  return (
    <div role="status">
      <span className="sr-only">Árfolyamok betöltése…</span>

      <div aria-hidden="true">
        <CurrencyTilesSkeleton count={currencies.length} />

        <div className={cardClassName}>
          <Skeleton className={chartSkeletonClassName} />
        </div>
      </div>
    </div>
  )
}
