import { RotateCcw } from 'lucide-react'
import { useEffect, useState } from 'react'

import { CategorySettings } from '@/components/category-settings'
import { ControlButton, ControlTrack } from '@/components/control'
import { EmptyMessage, ErrorMessage } from '@/components/messages'
import { PageToolbar } from '@/components/page-toolbar'
import { Skeleton } from '@/components/ui/skeleton'
import { useSourceSelection } from '@/hooks/use-source-selection'
import { categories } from '@/lib/categories'
import { panelClassName } from '@/lib/panel'
import { cn } from '@/lib/utils'

const nameCollator = new Intl.Collator('hu-HU')
// Space alone keeps the categories apart. The margin takes back the padding of the first and the last row,
// so the panel has the same space on every side.
const listClassName = '-my-2.5 space-y-1'

export function SourcesPage() {
  const {
    sources,
    isLoading,
    error,
    retry,
    disabledSourceKeys,
    disabledCategorySlugs,
    toggleSource,
    toggleCategory,
    resetSelection,
  } = useSourceSelection()
  const [openSlugs, setOpenSlugs] = useState<string[]>([])

  // The rows follow the order of the navigation.
  const sections = categories
    .map((category) => ({
      category,
      isEnabled: !disabledCategorySlugs.includes(category.slug),
      sources: sources
        .filter((source) => source.category === category.slug)
        .sort((first, second) => nameCollator.compare(first.name, second.name)),
    }))
    .filter((section) => section.sources.length > 0)

  const isReady = !isLoading && !error && sources.length > 0
  const enabledCategoryCount = categories.filter((category) => !disabledCategorySlugs.includes(category.slug)).length
  const enabledSourceCount = sources.filter((source) => !disabledSourceKeys.includes(source.key)).length
  const isCustomized = enabledCategoryCount < categories.length || enabledSourceCount < sources.length

  useEffect(() => {
    document.title = 'Testreszabás | hírfolyam'
  }, [])

  function toggleOpen(slug: string) {
    setOpenSlugs((previous) => previous.includes(slug)
      ? previous.filter((openSlug) => openSlug !== slug)
      : [...previous, slug])
  }

  return (
    <>
      <PageToolbar
        title="Testreszabás"
        action={isReady && isCustomized && (
          <ControlTrack>
            <ControlButton variant="action" onClick={resetSelection}>
              <RotateCcw aria-hidden="true" strokeWidth={1.75} className="size-4" />
              Visszaállítás
            </ControlButton>
          </ControlTrack>
        )}
        status={isReady && (
          <p className="flex items-center gap-3 text-xs text-neutral-400">
            <span>
              <span className="font-semibold tabular-nums text-neutral-50">
                {enabledCategoryCount}/{categories.length}
              </span>
              {' '}téma
            </span>

            <span>
              <span className="font-semibold tabular-nums text-neutral-50">
                {enabledSourceCount}/{sources.length}
              </span>
              {' '}forrás
            </span>
          </p>
        )}
      />

      {isLoading && (
        <div aria-busy="true" className={cn('mt-4', panelClassName)}>
          <p role="status" className="sr-only">Források betöltése…</p>
          <ul aria-hidden="true" className={listClassName}>
            {categories.map((category) => (
              <li key={category.slug} className="flex items-center gap-3 py-2.5">
                <Skeleton className="h-5.5 w-20" />
                <Skeleton className="ml-auto h-6 w-28 rounded-full sm:w-36" />
                <Skeleton className="h-5 w-9 rounded-full" />
              </li>
            ))}
          </ul>
        </div>
      )}

      {!isLoading && error && <ErrorMessage onRetry={retry}>{error}</ErrorMessage>}

      {!isLoading && !error && sources.length === 0 && (
        <EmptyMessage>Még nincs megjeleníthető hírforrás.</EmptyMessage>
      )}

      {isReady && (
        <div className={cn('mt-4', panelClassName)}>
          <ul className={listClassName}>
            {sections.map(({ category, isEnabled, sources: sectionSources }) => (
              <CategorySettings
                key={category.slug}
                category={category}
                sources={sectionSources}
                isEnabled={isEnabled}
                isOpen={openSlugs.includes(category.slug)}
                disabledSourceKeys={disabledSourceKeys}
                onOpenChange={() => {
                  toggleOpen(category.slug)
                }}
                onToggleCategory={() => {
                  toggleCategory(category.slug)
                }}
                onToggleSource={toggleSource}
              />
            ))}
          </ul>
        </div>
      )}
    </>
  )
}
