import { useEffect, useState } from 'react'

import { useSourceSelection } from '@/hooks/use-source-selection'
import { countArticlesPublishedAfter, getArticles } from '@/lib/api'
import type { Article } from '@/types/article'

export function useArticles(category: string | undefined, search?: string) {
  const {
    sourceFilter,
    disabledCategorySlugs,
    lastUpdatedAt,
    isLoading: sourcesLoading,
    error: sourcesError,
    retry: retrySources,
  } = useSourceSelection()
  // A category page shows its own articles even when the category is hidden.
  const categoryFilter = category ? '' : [...disabledCategorySlugs].sort().join(',')
  const filterKey = JSON.stringify([
    category,
    search,
    sourceFilter,
    categoryFilter,
  ])
  const [previousFilterKey, setPreviousFilterKey] = useState(filterKey)
  const [articles, setArticles] = useState<Article[]>([])
  const [page, setPage] = useState(1)
  const [attempt, setAttempt] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [hasMore, setHasMore] = useState(false)
  const [totalItems, setTotalItems] = useState(0)
  const [error, setError] = useState<string | null>(null)

  if (previousFilterKey !== filterKey) {
    setPreviousFilterKey(filterKey)
    setArticles([])
    setPage(1)
    setIsLoading(true)
    setHasMore(false)
    setTotalItems(0)
    setError(null)
  }

  // Only the feeds look for new articles; search results stay as they are.
  const watchesNewArticles = search === undefined
  const newestPublishedAt = articles[0]?.publishedAt ?? null
  const [newArticleCount, setNewArticleCount] = useState(0)
  // The import the list already contains when its newest article changes; only a later import brings new articles.
  const [loadedList, setLoadedList] = useState({ newestPublishedAt, lastUpdatedAt })

  if (loadedList.newestPublishedAt !== newestPublishedAt) {
    setLoadedList({ newestPublishedAt, lastUpdatedAt })
    setNewArticleCount(0)
  }

  useEffect(() => {
    if (
      !watchesNewArticles
      || newestPublishedAt === null
      || sourceFilter === null
      || lastUpdatedAt === loadedList.lastUpdatedAt
    ) {
      return
    }

    const controller = new AbortController()

    countArticlesPublishedAfter(
      category,
      newestPublishedAt,
      controller.signal,
      sourceFilter,
      categoryFilter ? categoryFilter.split(',') : [],
    )
      .then((count) => {
        if (!controller.signal.aborted) {
          setNewArticleCount(count)
        }
      })
      .catch(() => {
        // The next import checks again.
      })

    return () => {
      controller.abort()
    }
  }, [watchesNewArticles, newestPublishedAt, lastUpdatedAt, loadedList.lastUpdatedAt, category, sourceFilter, categoryFilter])

  useEffect(() => {
    if (sourceFilter === null) {
      return
    }

    const controller = new AbortController()
    const requestedSources = sourceFilter

    async function loadArticles() {
      setIsLoading(true)
      setError(null)

      try {
        const response = await getArticles(
          category,
          page,
          controller.signal,
          requestedSources,
          categoryFilter ? categoryFilter.split(',') : [],
          search,
        )

        if (controller.signal.aborted) {
          return
        }

        setArticles((previous) => {
          if (page === 1) {
            return response.items
          }

          const existingIds = new Set(previous.map((article) => article.id))
          const newArticles = response.items.filter((article) => !existingIds.has(article.id))

          return [...previous, ...newArticles]
        })

        setHasMore(response.page < response.totalPages)
        setTotalItems(response.totalItems)
      } catch {
        if (!controller.signal.aborted) {
          setError('Nem sikerült betölteni a cikkeket.')
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false)
        }
      }
    }

    void loadArticles()

    return () => {
      controller.abort()
    }
  }, [category, search, sourceFilter, categoryFilter, page, attempt])

  function loadMore() {
    if (isLoading || error || sourcesLoading || sourcesError || !hasMore) {
      return
    }

    setIsLoading(true)
    setPage((previous) => previous + 1)
  }

  function retry() {
    if (sourcesError) {
      retrySources()
      return
    }

    setIsLoading(true)
    setError(null)
    setAttempt((previous) => previous + 1)
  }

  // Loads the first page again; the list on the screen stays until the new one arrives.
  function showNewArticles() {
    setNewArticleCount(0)
    // The reloaded list contains the latest import, and a count still on its way is dropped.
    setLoadedList((previous) => ({ ...previous, lastUpdatedAt }))
    setIsLoading(true)
    setError(null)
    setPage(1)
    setAttempt((previous) => previous + 1)
  }

  return {
    articles,
    isLoading: sourcesLoading || (sourceFilter !== null && isLoading),
    hasEnabledSources: sourceFilter !== '',
    hasMore,
    totalItems,
    newArticleCount,
    error: sourcesError ?? error,
    loadMore,
    retry,
    showNewArticles,
  }
}
