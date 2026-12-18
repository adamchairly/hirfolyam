import { SourceChip } from '@/components/source-chip'
import { SourceToggle } from '@/components/source-toggle'
import { Switch } from '@/components/ui/switch'
import { cn } from '@/lib/utils'
import type { Category } from '@/types/article'
import type { Source } from '@/types/source'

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
  const previewSources = sources.toSorted((first, second) => second.articleCount - first.articleCount)

  return (
    <li className={cn(isOpen && 'not-last:pb-6')}>
      <div className="flex items-center gap-2 sm:gap-3">
        <button
          type="button"
          aria-expanded={isOpen}
          aria-controls={panelId}
          onClick={onOpenChange}
          className="group flex min-w-0 flex-1 items-center justify-between gap-2 rounded-md py-2.5 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
        >
          <span className={cn(
            'type-subtitle truncate transition-colors',
            isEnabled ? 'text-neutral-50' : 'text-neutral-500 group-hover:text-neutral-300',
          )}>
            {category.name}
          </span>

          <SourceChip sources={previewSources} isDimmed={!isEnabled} hasArrow>
            {enabledCount}/{sources.length}
            <span className="max-sm:sr-only"> forrás</span>
          </SourceChip>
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
          // The rows reach past the edge of the panel's content, so their icons line up with the name of the category.
          className="-mx-2 grid gap-x-2 pt-1 sm:grid-cols-2 md:grid-cols-3"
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
