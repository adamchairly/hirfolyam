import { Link } from 'react-router-dom'

import { EmptyMessage } from '@/components/messages'

export function DisabledSourcesMessage() {
  return (
    <EmptyMessage>
      Minden forrás ki van kapcsolva.{' '}
      <Link to="/sources" className="text-neutral-50 underline underline-offset-4">
        Kapcsolj be legalább egy forrást.
      </Link>
    </EmptyMessage>
  )
}
