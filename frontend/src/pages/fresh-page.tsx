import { useEffect } from 'react'

import { ArticleFeed } from '@/components/article-feed'
import { ArticleLayoutToggle } from '@/components/article-layout-toggle'
import { HotTopics } from '@/components/hot-topics'
import { HotTopicsToggle } from '@/components/hot-topics-toggle'
import { PageToolbar } from '@/components/page-toolbar'

interface FreshPageProps {
  lastUpdatedAt: string | null
}

export function FreshPage({ lastUpdatedAt }: FreshPageProps) {
  useEffect(() => {
    document.title = 'Friss | hírfolyam'
  }, [])

  return (
    <>
      <PageToolbar
        title="Friss"
        lastUpdatedAt={lastUpdatedAt}
        action={(
          <>
            <HotTopicsToggle />
            <ArticleLayoutToggle />
          </>
        )}
      />

      <HotTopics />

      <ArticleFeed label="Friss cikkek" emptyMessage="Még nincs cikk." />
    </>
  )
}
