import { Skeleton } from '@/components/ui/skeleton'
import { useArticleLayout } from '@/hooks/use-article-layout'
import { articleListClassNames, type ArticleLayout } from '@/lib/article-layout'

// The layout overrides the one chosen by the reader.
export function ArticleListSkeleton({ layout: fixedLayout }: { layout?: ArticleLayout }) {
  const { layout: chosenLayout } = useArticleLayout()
  const layout = fixedLayout ?? chosenLayout

  return (
    <div role="status">
      <span className="sr-only">Cikkek betöltése…</span>

      {layout === 'grid' ? (
        <div aria-hidden="true" className={articleListClassNames.grid}>
          {[0, 1, 2, 3, 4, 5].map((index) => (
            <div key={index} className="space-y-3">
              <Skeleton className="aspect-[3/2] w-full rounded-none" />
              <Skeleton className="mt-4 h-5 w-full" />
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="mt-4 h-3 w-24" />
            </div>
          ))}
        </div>
      ) : (
        <div aria-hidden="true" className={articleListClassNames.list}>
          {[0, 1, 2].map((index) => (
            <div key={index} className="flex flex-col gap-5 sm:flex-row sm:gap-7">
              <Skeleton className="aspect-[3/2] w-full shrink-0 self-start rounded-none sm:w-64 md:w-80" />
              <div className="flex-1 space-y-3">
                <Skeleton className="h-7 w-full" />
                <Skeleton className="h-7 w-4/5" />
                <Skeleton className="mt-5 h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
                <Skeleton className="mt-5 h-3 w-28" />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
