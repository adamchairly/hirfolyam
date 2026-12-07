import { ArrowUp } from 'lucide-react'

import { Button } from '@/components/ui/button'

const maximumShownCount = 99

interface NewArticlesButtonProps {
  count: number
  onClick: () => void
}

// Floats above the list, so the articles on the screen never move by themselves.
// It lines up with the scroll to top button in the corner.
export function NewArticlesButton({ count, onClick }: NewArticlesButtonProps) {
  const shownCount = count > maximumShownCount ? `${maximumShownCount}+` : count

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-5 z-40 flex justify-center sm:bottom-7"
    >
      {count > 0 && (
        <Button
          type="button"
          className="pointer-events-auto h-10 gap-2 rounded-full px-4 font-semibold shadow-lg shadow-black/40 duration-200 animate-in fade-in-0 slide-in-from-bottom-2 motion-reduce:animate-none"
          onClick={onClick}
        >
          <ArrowUp strokeWidth={2.25} />
          {shownCount} új cikk
        </Button>
      )}
    </div>
  )
}
