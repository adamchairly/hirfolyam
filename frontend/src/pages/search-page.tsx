import { useEffect, type ReactNode } from 'react'
import { useSearchParams } from 'react-router-dom'

import { ArticleLayoutToggle } from '@/components/article-layout-toggle'
import { ArticleList } from '@/components/article-list'
import { ArticleListSkeleton } from '@/components/article-list-skeleton'
import { DisabledSourcesMessage } from '@/components/disabled-sources-message'
import { InfiniteScroll } from '@/components/infinite-scroll'
import { EmptyMessage, ErrorMessage } from '@/components/messages'
import { useArticles } from '@/hooks/use-articles'
import { useDebouncedValue } from '@/hooks/use-debounced-value'
import { maximumSearchLength, searchDelay } from '@/lib/search'

const countFormatter = new Intl.NumberFormat('hu-HU')

function SearchToolbar({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <p role="status" className="text-sm text-neutral-400">
        {children}
      </p>

      <ArticleLayoutToggle />
    </div>
  )
}

interface SearchResultsProps {
  search: string
}

function SearchResults({ search }: SearchResultsProps) {
  const {
    articles,
    isLoading,
    hasMore,
    hasEnabledSources,
    totalItems,
    error,
    loadMore,
    retry,
  } = useArticles(undefined, search)

  return (
    <section aria-label="Keresési találatok" className="flex flex-col gap-6">
      <SearchToolbar>
        {isLoading
          ? 'Találatok betöltése…'
          : !error && `${countFormatter.format(totalItems)} találat erre: „${search}”`}
      </SearchToolbar>

      {isLoading && articles.length === 0 && <ArticleListSkeleton />}

      <ArticleList
        articles={articles}
        label="Találati lista"
        isLoading={isLoading}
        search={search}
      />

      {!isLoading && !error && articles.length === 0 && (
        hasEnabledSources ? (
          <EmptyMessage title="Nincs találat.">Próbálj másik szót vagy rövidebb kifejezést.</EmptyMessage>
        ) : (
          <DisabledSourcesMessage />
        )
      )}

      {error && <ErrorMessage onRetry={retry}>{error}</ErrorMessage>}

      {articles.length > 0 && !error && (
        <InfiniteScroll
          hasMore={hasMore}
          isLoading={isLoading}
          onLoadMore={loadMore}
          loadingLabel="További találatok betöltése…"
        />
      )}
    </section>
  )
}

export function SearchPage() {
  const [searchParams] = useSearchParams()
  const search = searchParams.get('q') ?? ''
  const query = search.trim()
  const debouncedQuery = useDebouncedValue(query, searchDelay, '')
  const isPending = query !== debouncedQuery
  const isTooLong = search.length > maximumSearchLength

  useEffect(() => {
    document.title = 'Keresési találatok | hírfolyam'
  }, [])

  return (
    <>
      <h1 className="sr-only">
        Keresési találatok
      </h1>

      {isTooLong ? (
        <ErrorMessage>Legfeljebb {maximumSearchLength} karakterre kereshetsz.</ErrorMessage>
      ) : !query ? (
        <EmptyMessage>Írj be egy szót vagy kifejezést a kereséshez.</EmptyMessage>
      ) : isPending ? (
        <>
          <SearchToolbar>Keresés…</SearchToolbar>
          <ArticleListSkeleton />
        </>
      ) : (
        <SearchResults
          key={debouncedQuery}
          search={debouncedQuery}
        />
      )}
    </>
  )
}
