import { ArticleList } from '@/components/article-list'
import { ArticleListSkeleton } from '@/components/article-list-skeleton'
import { DisabledSourcesMessage } from '@/components/disabled-sources-message'
import { useRef } from 'react'

import { InfiniteScroll } from '@/components/infinite-scroll'
import { NewArticlesButton } from '@/components/new-articles-button'
import { Button } from '@/components/ui/button'
import { useArticles } from '@/hooks/use-articles'

interface ArticleFeedProps {
  category?: string
  label: string
  emptyMessage: string
}

export function ArticleFeed({ category, label, emptyMessage }: ArticleFeedProps) {
  const {
    articles,
    isLoading,
    hasMore,
    hasEnabledSources,
    newArticleCount,
    error,
    loadMore,
    retry,
    showNewArticles,
  } = useArticles(category)
  const feedRef = useRef<HTMLDivElement>(null)

  function handleShowNewArticles() {
    // Scrolling up brings the header back, so the list is measured from below it.
    const headerHeight = Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--site-header-height')) || 0
    const feedTop = (feedRef.current?.getBoundingClientRect().top ?? 0) - headerHeight

    // Only a reader who has scrolled past the top of the list is taken back to it.
    if (feedTop < 0) {
      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

      window.scrollTo({
        top: window.scrollY + feedTop,
        behavior: prefersReducedMotion ? 'instant' : 'smooth',
      })
    }

    showNewArticles()
  }

  return (
    <div ref={feedRef}>
      <NewArticlesButton count={newArticleCount} onClick={handleShowNewArticles} />

      {isLoading && articles.length === 0 && <ArticleListSkeleton />}

      <ArticleList articles={articles} label={label} isLoading={isLoading} />

      {!isLoading && !error && articles.length === 0 && (
        hasEnabledSources ? (
          <p role="status" className="py-16 text-center text-neutral-400">
            {emptyMessage}
          </p>
        ) : (
          <DisabledSourcesMessage />
        )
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
          loadingLabel="További cikkek betöltése…"
        />
      )}
    </div>
  )
}
