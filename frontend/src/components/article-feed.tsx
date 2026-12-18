import { ArticleList } from '@/components/article-list'
import { ArticleListSkeleton } from '@/components/article-list-skeleton'
import { DisabledSourcesMessage } from '@/components/disabled-sources-message'
import { useRef } from 'react'

import { InfiniteScroll } from '@/components/infinite-scroll'
import { EmptyMessage, ErrorMessage } from '@/components/messages'
import { NewArticlesButton } from '@/components/new-articles-button'
import { useArticles } from '@/hooks/use-articles'

// The gap of the page, kept above the list when the page scrolls back to it.
const feedOffset = 24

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
    const feedTop = (feedRef.current?.getBoundingClientRect().top ?? 0) - headerHeight - feedOffset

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
    <div ref={feedRef} className="flex flex-col gap-6">
      <NewArticlesButton count={newArticleCount} onClick={handleShowNewArticles} />

      {isLoading && articles.length === 0 && <ArticleListSkeleton />}

      <ArticleList articles={articles} label={label} isLoading={isLoading} />

      {!isLoading && !error && articles.length === 0 && (
        hasEnabledSources ? (
          <EmptyMessage>{emptyMessage}</EmptyMessage>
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
          loadingLabel="További cikkek betöltése…"
        />
      )}
    </div>
  )
}
