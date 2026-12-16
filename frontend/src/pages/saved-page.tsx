import { useEffect } from 'react'

import { ArticleLayoutToggle } from '@/components/article-layout-toggle'
import { ArticleList } from '@/components/article-list'
import { ArticleListSkeleton } from '@/components/article-list-skeleton'
import { InfiniteScroll } from '@/components/infinite-scroll'
import { PageToolbar } from '@/components/page-toolbar'
import { Button } from '@/components/ui/button'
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
            <span className="font-semibold tabular-nums text-neutral-100">
              {countFormatter.format(bookmarks.length)}
            </span>
            {' '}mentett hír
          </p>
        )}
      />

      {isLoading && articles.length === 0 && <ArticleListSkeleton />}

      <ArticleList articles={articles} label="Mentett hírek" isLoading={isLoading} />

      {!isLoading && !error && !hasMore && articles.length === 0 && (
        <p role="status" className="py-16 text-center text-neutral-400">
          Még nincs mentett híred.
        </p>
      )}

      {error && (
        <div className="space-y-4 py-12 text-center">
          <p role="alert" className="text-neutral-300">
            {error}
          </p>
          <Button variant="outline" onClick={retry}>
            Újrapróbálom
          </Button>
        </div>
      )}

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
