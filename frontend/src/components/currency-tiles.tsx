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

// The same track as the segmented controls, only larger.
// The pressed tile has the color of the chart box under it, so the two read as one.
const trackClassName = 'grid grid-cols-2 gap-0.5 rounded-md bg-neutral-900/35 p-0.5 md:grid-cols-4'
const tileClassName = 'flex min-w-0 flex-col items-start gap-0.5 rounded-[4px] px-3 py-2.5 sm:px-4 sm:py-3'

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
              'group text-left outline-none transition-colors hover:not-aria-pressed:bg-neutral-900/50 focus-visible:ring-2 focus-visible:ring-ring/50 aria-pressed:bg-neutral-900',
            )}
            onClick={() => {
              onSelect(tile.key)
            }}
          >
            <span className="text-xs font-semibold tracking-wide text-neutral-400 group-aria-pressed:text-neutral-300">
              {tile.label}
            </span>

            <span className="text-lg font-semibold tracking-tight whitespace-nowrap tabular-nums text-neutral-300 group-aria-pressed:text-neutral-50 sm:text-xl">
              {formatter.format(tile.rate)} Ft
            </span>

            <span
              className={cn(
                'flex items-center gap-0.5 text-[11px] font-medium whitespace-nowrap tabular-nums sm:text-xs',
                movement.className,
              )}
            >
              {movement.icon && <movement.icon aria-hidden="true" strokeWidth={2.5} className="size-3.5" />}
              {movement.sign}{formatter.format(Math.abs(change))} Ft
              ({movement.sign}{percentageFormatter.format(Math.abs(change) / tile.first)})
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
          <Skeleton className="mt-1 h-6 w-24" />
          <Skeleton className="mt-1 h-3.5 w-28" />
        </div>
      ))}
    </div>
  )
}
