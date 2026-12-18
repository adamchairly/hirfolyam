import { createStoredValue } from '@/lib/stored-value'

export type ArticleLayout = 'list' | 'grid'

// The space between the articles belongs to the list, so it is the same for the articles and their placeholders.
export const articleListClassNames: Record<ArticleLayout, string> = {
  list: 'flex flex-col gap-14 sm:gap-16',
  grid: 'grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 sm:gap-y-10 lg:grid-cols-3',
}

export const articleLayout = createStoredValue<ArticleLayout>(
  'hirfolyam.articleLayout',
  'list',
  (stored) => stored === 'grid' ? 'grid' : 'list',
)
