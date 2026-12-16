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
    <header className="space-y-2 py-9 text-center sm:py-12">
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
        {title}
      </h1>

      <LastUpdated value={lastUpdatedAt} now={now} />
    </header>
  )
}
