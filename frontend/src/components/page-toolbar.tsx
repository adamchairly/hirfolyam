import type { ReactNode } from 'react'

import { LastUpdated } from '@/components/last-updated'
import { useCurrentTime } from '@/hooks/use-current-time'

interface PageToolbarProps {
  // The navigation already shows the page, so only screen readers read out the title.
  title: string
  lastUpdatedAt?: string | null
  action?: ReactNode
  // A short status in place of the last update time.
  status?: ReactNode
}

export function PageToolbar({ title, lastUpdatedAt = null, action, status }: PageToolbarProps) {
  const now = useCurrentTime()

  return (
    <header className="flex min-h-8 items-center justify-between gap-4 pt-6">
      <h1 className="sr-only">
        {title}
      </h1>

      {status ?? <LastUpdated value={lastUpdatedAt} now={now} />}

      {action && (
        <div className="ml-auto flex shrink-0 items-center gap-2">
          {action}
        </div>
      )}
    </header>
  )
}
