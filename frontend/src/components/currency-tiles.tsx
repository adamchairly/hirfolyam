import { ChevronDown, ChevronUp } from 'lucide-react'

import { Skeleton } from '@/components/ui/skeleton'
import { getRateFormatter } from '@/lib/exchange-rate-format'
import { cn } from '@/lib/utils'

export interface CurrencyTile {
  key: string
  label: string
  fractionDigits: number
  // The rate on the first day of the range, which the change is counted from.
  first: number
  // The latest rate, or the one under the cursor of the chart.
  rate: number
}

interface CurrencyTilesProps {
  tiles: CurrencyTile[]
  selectedKey: string
  onSelect: (key: string) => void
}

const percentageFormatter = new Intl.NumberFormat('hu-HU', {
  style: 'percent',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

// Every tab is faintly underlined, which shows that it can be clicked. The line of the chosen one is white,
// like a tab of the main navigation. The rates are set like the titles of the articles.
// Without padding the rates line up with the edge of the chart under them.
const trackClassName = 'grid grid-cols-2 gap-x-4 gap-y-3 sm:gap-x-6 md:grid-cols-4'
const tileClassName = 'flex min-w-0 flex-col items-start gap-1 border-b-2 border-neutral-700 pt-1 pb-3'

function getMovement(change: number) {
  if (change > 0) {
    return { className: 'text-red-400', icon: ChevronUp, sign: '+' }
  }

  if (change < 0) {
    return { className: 'text-emerald-400', icon: ChevronDown, sign: '−' }
  }

  return { className: 'text-neutral-400', icon: null, sign: '' }
}

export function CurrencyTiles({ tiles, selectedKey, onSelect }: CurrencyTilesProps) {
  return (
    <div role="group" aria-label="Deviza" className={trackClassName}>
      {tiles.map((tile) => {
        const formatter = getRateFormatter(tile.fractionDigits)
        const change = tile.rate - tile.first
        const movement = getMovement(change)

        return (
          <button
            key={tile.key}
            type="button"
            aria-pressed={tile.key === selectedKey}
            className={cn(
              tileClassName,
              'group rounded-t-sm text-left outline-none transition-colors hover:not-aria-pressed:border-neutral-500 focus-visible:ring-2 focus-visible:ring-ring/50 aria-pressed:border-neutral-100',
            )}
            onClick={() => {
              onSelect(tile.key)
            }}
          >
            <span className="text-xs font-semibold text-neutral-400 group-aria-pressed:text-neutral-50">
              {tile.label}
            </span>

            <span className="type-title whitespace-nowrap tabular-nums text-neutral-300 transition-colors group-hover:text-neutral-50 group-aria-pressed:text-neutral-50">
              {formatter.format(tile.rate)} Ft
            </span>

            {/* On the narrowest phones the percentage goes on a line of its own. */}
            <span
              className={cn(
                'flex flex-wrap items-center gap-x-1 text-xs font-medium whitespace-nowrap tabular-nums',
                movement.className,
              )}
            >
              <span className="flex items-center gap-0.5">
                {movement.icon && <movement.icon aria-hidden="true" strokeWidth={2.5} className="size-3.5" />}
                {movement.sign}{formatter.format(Math.abs(change))} Ft
              </span>
              <span>({movement.sign}{percentageFormatter.format(Math.abs(change) / tile.first)})</span>
            </span>
          </button>
        )
      })}
    </div>
  )
}

export function CurrencyTilesSkeleton({ count }: { count: number }) {
  return (
    <div className={trackClassName}>
      {Array.from({ length: count }, (_item, index) => (
        <div key={index} className={tileClassName}>
          <Skeleton className="h-4 w-14" />
          <Skeleton className="h-7 w-28 sm:h-8 lg:h-10" />
          <Skeleton className="h-4 w-28" />
        </div>
      ))}
    </div>
  )
}
