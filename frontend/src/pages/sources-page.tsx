import { RotateCcw } from 'lucide-react'
import { useEffect, useState } from 'react'

import { CategorySettings } from '@/components/category-settings'
import { PageHeader } from '@/components/page-header'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useSourceSelection } from '@/hooks/use-source-selection'
import { categories } from '@/lib/categories'

const nameCollator = new Intl.Collator('hu-HU')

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
      <PageHeader
        title="Testreszabás"
        lastUpdatedAt={null}
        action={isReady && isCustomized && (
          <div className="inline-flex items-center rounded-md bg-neutral-900/35 p-0.5">
            <button
              type="button"
              aria-label="Visszaállítás"
              onClick={resetSelection}
              className="inline-flex size-7 items-center justify-center rounded-[4px] text-neutral-500 outline-none transition-colors hover:text-neutral-200 focus-visible:ring-2 focus-visible:ring-ring/50"
            >
              <RotateCcw strokeWidth={1.75} className="size-4" />
            </button>
          </div>
        )}
      >
        {isReady && (
          <p className="flex items-center justify-center gap-3 text-xs text-neutral-400">
            <span>
              <span className="font-semibold tabular-nums text-neutral-100">
                {enabledCategoryCount}/{categories.length}
              </span>
              {' '}téma
            </span>

            <span>
              <span className="font-semibold tabular-nums text-neutral-100">
                {enabledSourceCount}/{sources.length}
              </span>
              {' '}forrás
            </span>
          </p>
        )}
      </PageHeader>

      {isLoading && (
        <div aria-busy="true">
          <p role="status" className="sr-only">Források betöltése…</p>
          <ul aria-hidden="true" className="divide-y divide-neutral-800 rounded-md bg-neutral-900">
            {categories.map((category) => (
              <li key={category.slug} className="flex items-center gap-3 px-4 py-4">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="ml-auto h-5 w-14 rounded-full" />
                <Skeleton className="h-5 w-9 rounded-full" />
              </li>
            ))}
          </ul>
        </div>
      )}

      {!isLoading && error && (
        <div className="space-y-4 py-12 text-center">
          <p role="alert" className="text-neutral-300">{error}</p>
          <Button variant="outline" onClick={retry}>Újrapróbálom</Button>
        </div>
      )}

      {!isLoading && !error && sources.length === 0 && (
        <p role="status" className="py-16 text-center text-neutral-400">
          Még nincs megjeleníthető hírforrás.
        </p>
      )}

      {isReady && (
        <ul className="divide-y divide-neutral-800 overflow-hidden rounded-md bg-neutral-900">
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
      )}
    </>
  )
}
