import { ChevronDown } from 'lucide-react'

import { SourceIcon } from '@/components/source-icon'
import { SourceToggle } from '@/components/source-toggle'
import { Switch } from '@/components/ui/switch'
import { cn } from '@/lib/utils'
import type { Category } from '@/types/article'
import type { Source } from '@/types/source'

const previewIconCount = 4

interface CategorySettingsProps {
  category: Category
  sources: Source[]
  isEnabled: boolean
  isOpen: boolean
  disabledSourceKeys: string[]
  onOpenChange: () => void
  onToggleCategory: () => void
  onToggleSource: (key: string) => void
}

export function CategorySettings({
  category,
  sources,
  isEnabled,
  isOpen,
  disabledSourceKeys,
  onOpenChange,
  onToggleCategory,
  onToggleSource,
}: CategorySettingsProps) {
  const panelId = `category-${category.slug}-sources`
  const enabledCount = sources.filter((source) => !disabledSourceKeys.includes(source.key)).length
  // The sources with the most articles stand for the category, the stable sort keeps ties in name order.
  const previewSources = sources
    .toSorted((first, second) => second.articleCount - first.articleCount)
    .slice(0, previewIconCount)

  return (
    <li>
      <div className="flex items-center gap-3 pr-4">
        <button
          type="button"
          aria-expanded={isOpen}
          aria-controls={panelId}
          onClick={onOpenChange}
          className="flex min-w-0 flex-1 items-center gap-3 py-3.5 pl-4 text-left focus-visible:outline-offset-[-2px]"
        >
          <span className={cn(
            'truncate text-base font-semibold transition-colors',
            isEnabled ? 'text-neutral-50' : 'text-neutral-500',
          )}>
            {category.name}
          </span>

          <span className="text-xs tabular-nums text-neutral-500">
            {enabledCount}/{sources.length}
          </span>

          <span
            aria-hidden="true"
            className={cn('ml-auto flex items-center transition-opacity', !isEnabled && 'opacity-40 grayscale')}
          >
            {previewSources.map((source) => (
              <SourceIcon
                key={source.key}
                source={source}
                className="-ml-1.5 size-5 rounded-full bg-neutral-800 ring-2 ring-neutral-900 first:ml-0"
              />
            ))}
          </span>

          <ChevronDown
            aria-hidden="true"
            className={cn('size-4 shrink-0 text-neutral-500 transition-transform', isOpen && 'rotate-180')}
          />
        </button>

        <Switch
          checked={isEnabled}
          onCheckedChange={onToggleCategory}
          aria-label={category.name}
        />
      </div>

      {isOpen && (
        <ul
          id={panelId}
          aria-label={category.name}
          className="grid gap-0.5 border-t border-neutral-800 bg-neutral-950/30 p-2 sm:grid-cols-2 md:grid-cols-3"
        >
          {sources.map((source) => (
            <li key={source.key}>
              <SourceToggle
                source={source}
                isEnabled={!disabledSourceKeys.includes(source.key)}
                onToggle={() => {
                  onToggleSource(source.key)
                }}
              />
            </li>
          ))}
        </ul>
      )}
    </li>
  )
}
