import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'

import { ScrollReset } from '@/components/scroll-reset'
import { ScrollToTop } from '@/components/scroll-to-top'
import { SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'
import { SiteTopBar } from '@/components/site-top-bar'
import { useSourceSelection } from '@/hooks/use-source-selection'
import { CategoryPage } from '@/pages/category-page'
import { FreshPage } from '@/pages/fresh-page'
import { HotTopicPage } from '@/pages/hot-topic-page'
import { RatesPage } from '@/pages/rates-page'
import { SavedPage } from '@/pages/saved-page'
import { SearchPage } from '@/pages/search-page'
import { SourcesPage } from '@/pages/sources-page'

// Loads only when opened. The header widget stays in the main bundle.
const WeatherPage = lazy(async () => {
  const { WeatherPage: Page } = await import('@/pages/weather-page')

  return { default: Page }
})

export default function App() {
  const { lastUpdatedAt } = useSourceSelection()

  return (
    <BrowserRouter>
      <ScrollReset />

      <div className="flex min-h-svh flex-col bg-neutral-800 font-sans text-neutral-50">
        <SiteTopBar />

        <SiteHeader />

        {/* The only place that spaces the parts of a page: the same gap under the header, between the parts and above the footer. */}
        <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6">
          <Routes>
            <Route path="/" element={<Navigate to="/fresh" replace />} />
            <Route path="/fresh" element={<FreshPage lastUpdatedAt={lastUpdatedAt} />} />
            <Route path="/sources" element={<SourcesPage />} />
            <Route path="/saved" element={<SavedPage />} />
            <Route path="/rates" element={<RatesPage />} />
            <Route path="/weather" element={<Suspense><WeatherPage /></Suspense>} />
            <Route path="/soruces" element={<Navigate to="/sources" replace />} />
            <Route path="/search" element={<SearchPage />} />
            <Route path="/topics/:id" element={<HotTopicPage />} />
            <Route path="/:slug" element={<CategoryPage lastUpdatedAt={lastUpdatedAt} />} />
            <Route path="*" element={<CategoryPage lastUpdatedAt={lastUpdatedAt} />} />
          </Routes>
        </main>

        <SiteFooter />

        <ScrollToTop />
      </div>
    </BrowserRouter>
  )
}
