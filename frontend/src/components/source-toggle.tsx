import { Check } from 'lucide-react'

import { SourceIcon } from '@/components/source-icon'
import { cn } from '@/lib/utils'
import type { Source } from '@/types/source'

const countFormatter = new Intl.NumberFormat('hu-HU')

interface SourceToggleProps {
  source: Source
  isEnabled: boolean
  onToggle: () => void
}

export function SourceToggle({ source, isEnabled, onToggle }: SourceToggleProps) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={isEnabled}
      title={source.name}
      onClick={onToggle}
      className="group flex w-full items-center gap-3 rounded-md p-2 text-left transition-colors hover:bg-neutral-900 focus-visible:-outline-offset-2"
    >
      <SourceIcon source={source} className={cn('size-7', !isEnabled && 'opacity-40 grayscale')} />

      <span className="flex min-w-0 flex-1 flex-col">
        <span className={cn(
          'truncate text-sm leading-5 font-medium transition-colors',
          isEnabled ? 'text-neutral-50' : 'text-neutral-500 group-hover:text-neutral-300',
        )}>
          {source.name}
        </span>

        <span className={cn(
          'text-xs leading-4 tabular-nums',
          isEnabled ? 'text-neutral-400' : 'text-neutral-500',
        )}>
          {countFormatter.format(source.articleCount)} cikk
        </span>
      </span>

      {isEnabled ? (
        <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-neutral-100 text-neutral-950">
          <Check strokeWidth={3} className="size-3.5" />
        </span>
      ) : (
        <span className="size-5 shrink-0 rounded-full ring-[1.5px] ring-neutral-500 ring-inset" />
      )}
    </button>
  )
}
