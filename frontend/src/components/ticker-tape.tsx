import { Pause, Play } from 'lucide-react'
import { useState } from 'react'

import { useTickers } from '@/hooks/use-tickers'
import { cn } from '@/lib/utils'
import type { Ticker } from '@/types/ticker'

const indexFormatter = new Intl.NumberFormat('hu-HU', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

const currencyFormatter = new Intl.NumberFormat('hu-HU', {
  maximumFractionDigits: 2,
})

const percentageFormatter = new Intl.NumberFormat('hu-HU', {
  style: 'percent',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

const timeFormatter = new Intl.DateTimeFormat('hu-HU', {
  timeZone: 'Europe/Budapest',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
})

const currencySymbols: Record<string, string> = {
  HUF: 'Ft',
}

function formatPrice({ price, currency }: Ticker): string {
  if (!currency) {
    return indexFormatter.format(price)
  }

  return `${currencyFormatter.format(price)} ${currencySymbols[currency] ?? currency}`
}

// Rising is green here; on the exchange rates it is red, because it means a weaker forint.
function getMovement({ price, previousClose }: Ticker) {
  const change = price - previousClose
  const percentage = percentageFormatter.format(Math.abs(change) / previousClose)

  if (change === 0) {
    return {
      className: 'text-neutral-100',
      symbol: '→',
      percentage,
      description: 'változatlan',
    }
  }

  const isRising = change > 0

  return {
    className: isRising ? 'text-emerald-400' : 'text-red-400',
    symbol: isRising ? '↑' : '↓',
    percentage,
    description: `${percentage} ${isRising ? 'emelkedés' : 'csökkenés'}`,
  }
}

function TickerItem({ ticker }: { ticker: Ticker }) {
  const price = formatPrice(ticker)
  const movement = getMovement(ticker)
  const description = `${ticker.name}: ${price}, ${movement.description}. Utolsó adat: ${timeFormatter.format(new Date(ticker.time))}, késleltetett.`

  return (
    <li title={description} className="flex items-baseline gap-1.5 px-3.5 whitespace-nowrap">
      <span className="sr-only">{description}</span>
      <span aria-hidden="true" className="text-neutral-400">{ticker.name}</span>
      <span aria-hidden="true" className="font-semibold tabular-nums text-neutral-100">{price}</span>
      <span aria-hidden="true" className={cn('font-semibold tabular-nums', movement.className)}>
        {movement.symbol} {movement.percentage}
      </span>
    </li>
  )
}

function TickerGroup({ tickers, isCopy = false }: { tickers: Ticker[], isCopy?: boolean }) {
  return (
    <ul
      aria-hidden={isCopy}
      aria-label={isCopy ? undefined : 'Tőzsdei árfolyamok'}
      className={cn(
        'ticker-group flex min-w-full shrink-0 items-center justify-around',
        isCopy && 'motion-reduce:hidden',
      )}
    >
      {tickers.map((ticker) => (
        <TickerItem key={ticker.id} ticker={ticker} />
      ))}
      <li className="px-3.5 whitespace-nowrap text-neutral-500">Késleltetett adatok, Yahoo Finance</li>
    </ul>
  )
}

export function TickerTape() {
  const tickers = useTickers()
  const [paused, setPaused] = useState(false)

  if (tickers?.length === 0) {
    return null
  }

  const label = paused ? 'Árfolyamszalag indítása' : 'Árfolyamszalag megállítása'

  // The row keeps its height while the prices load, so the page does not jump.
  return (
    <div className="relative h-9 bg-neutral-950 text-xs leading-4">
      {tickers && (
        <>
          <div
            data-paused={paused}
            className="ticker-tape relative flex h-full overflow-hidden motion-reduce:overflow-x-auto motion-reduce:[scrollbar-width:thin]"
          >
            <TickerGroup tickers={tickers} />
            <TickerGroup tickers={tickers} isCopy />
          </div>

          <div className="absolute inset-y-0 right-0 flex items-center bg-linear-to-r from-transparent to-neutral-950 to-40% pr-2 pl-8 motion-reduce:hidden">
            <button
              type="button"
              aria-label={label}
              title={label}
              className="inline-flex size-7 items-center justify-center rounded-sm text-neutral-400 transition-colors hover:text-neutral-100"
              onClick={() => {
                setPaused(!paused)
              }}
            >
              {paused ? <Play aria-hidden="true" className="size-3.5" /> : <Pause aria-hidden="true" className="size-3.5" />}
            </button>
          </div>
        </>
      )}
    </div>
  )
}
