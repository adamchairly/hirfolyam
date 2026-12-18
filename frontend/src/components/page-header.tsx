import { LastUpdated } from '@/components/last-updated'
import { useCurrentTime } from '@/hooks/use-current-time'

interface PageHeaderProps {
  title: string
  lastUpdatedAt: string | null
}

// For a title the navigation does not show, such as a hot topic or a not found message.
export function PageHeader({ title, lastUpdatedAt }: PageHeaderProps) {
  const now = useCurrentTime()

  return (
    <header className="space-y-2 text-center">
      <h1 className="type-title">
        {title}
      </h1>

      <LastUpdated value={lastUpdatedAt} now={now} />
    </header>
  )
}
