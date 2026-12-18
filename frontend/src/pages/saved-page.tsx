import { useEffect } from 'react'

import { ArticleLayoutToggle } from '@/components/article-layout-toggle'
import { ArticleList } from '@/components/article-list'
import { ArticleListSkeleton } from '@/components/article-list-skeleton'
import { InfiniteScroll } from '@/components/infinite-scroll'
import { EmptyMessage, ErrorMessage } from '@/components/messages'
import { PageToolbar } from '@/components/page-toolbar'
import { useBookmarks } from '@/hooks/use-bookmarks'
import { useSavedArticles } from '@/hooks/use-saved-articles'

const countFormatter = new Intl.NumberFormat('hu-HU')

export function SavedPage() {
  const {
    articles,
    isLoading,
    hasMore,
    error,
    loadMore,
    retry,
  } = useSavedArticles()
  const { bookmarks } = useBookmarks()

  useEffect(() => {
    document.title = 'Mentett hírek | hírfolyam'
  }, [])

  return (
    <>
      <PageToolbar
        title="Mentett hírek"
        action={<ArticleLayoutToggle />}
        status={bookmarks.length > 0 && (
          <p className="text-xs text-neutral-400">
            <span className="font-semibold tabular-nums text-neutral-50">
              {countFormatter.format(bookmarks.length)}
            </span>
            {' '}mentett hír
          </p>
        )}
      />

      {isLoading && articles.length === 0 && <ArticleListSkeleton />}

      <ArticleList articles={articles} label="Mentett hírek" isLoading={isLoading} />

      {!isLoading && !error && !hasMore && articles.length === 0 && (
        <EmptyMessage>Még nincs mentett híred.</EmptyMessage>
      )}

      {error && <ErrorMessage onRetry={retry}>{error}</ErrorMessage>}

      {articles.length > 0 && !error && (
        <InfiniteScroll
          hasMore={hasMore}
          isLoading={isLoading}
          onLoadMore={loadMore}
          loadingLabel="További mentett hírek betöltése…"
        />
      )}
    </>
  )
}
