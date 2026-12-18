import type { ReactNode } from 'react'

import { Button } from '@/components/ui/button'

interface ErrorMessageProps {
  // Left out when trying again would not help.
  onRetry?: () => void
  children: ReactNode
}

// Stands in place of the content that could not be loaded.
export function ErrorMessage({ onRetry, children }: ErrorMessageProps) {
  return (
    <div className="space-y-4 py-12 text-center">
      <p role="alert" className="text-neutral-300">{children}</p>
      {onRetry && <Button variant="outline" onClick={onRetry}>Újrapróbálom</Button>}
    </div>
  )
}

interface EmptyMessageProps {
  title?: string
  children: ReactNode
}

// Stands in place of a list with nothing in it.
export function EmptyMessage({ title, children }: EmptyMessageProps) {
  return (
    <div role="status" className="space-y-2 py-12 text-center">
      {title && <h2 className="type-title text-neutral-50">{title}</h2>}
      <p className="text-neutral-400">{children}</p>
    </div>
  )
}
