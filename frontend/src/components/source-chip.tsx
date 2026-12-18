import { ChevronDown } from 'lucide-react'
import type { ReactNode } from 'react'

import { SourceIcon } from '@/components/source-icon'
import { cn } from '@/lib/utils'
import type { Source } from '@/types/source'

const stackedIconCount = 3

interface SourceChipProps {
  // The logos of the first few are shown.
  sources: Pick<Source, 'key' | 'name' | 'iconUrl'>[]
  // For sources that are turned off.
  isDimmed?: boolean
  // For sources that open in place, under the chip.
  hasArrow?: boolean
  children: ReactNode
}

// Shows that the sources behind a text can be opened. The button around it needs the group class,
// because the chip takes its hover and open state from there.
export function SourceChip({ sources, isDimmed = false, hasArrow = false, children }: SourceChipProps) {
  return (
    <span
      className={cn(
        'inline-flex h-6 shrink-0 items-center gap-1.5 rounded-full bg-neutral-900 pl-[3px] text-xs font-medium whitespace-nowrap text-neutral-300 transition-colors group-hover:bg-neutral-950 group-hover:text-neutral-50 group-aria-expanded:bg-neutral-950 group-aria-expanded:text-neutral-50',
        hasArrow ? 'pr-1.5' : 'pr-2.5',
      )}
    >
      <span className={cn('flex -space-x-1', isDimmed && 'opacity-40 grayscale')}>
        {sources.slice(0, stackedIconCount).map((source) => (
          // The ring takes the color of the chip, so the overlapping icons look cut out.
          <SourceIcon
            key={source.key}
            source={source}
            className="size-4.5 ring-2 ring-neutral-900 transition-shadow group-hover:ring-neutral-950 group-aria-expanded:ring-neutral-950"
          />
        ))}
      </span>

      <span className="tabular-nums">{children}</span>

      {hasArrow && (
        <ChevronDown
          aria-hidden="true"
          strokeWidth={1.75}
          className="size-4 transition-transform group-aria-expanded:rotate-180"
        />
      )}
    </span>
  )
}
