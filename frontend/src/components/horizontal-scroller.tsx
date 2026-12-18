import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'

import { cn } from '@/lib/utils'

interface HorizontalScrollerProps {
  label: string
  previousLabel: string
  nextLabel: string
  className?: string
  children: ReactNode
}

// Bare arrows in the padding of the panel, so they neither cover the data nor draw the eye from it.
const arrowClassName = 'absolute top-1/2 z-10 hidden size-8 -translate-y-1/2 items-center justify-center rounded-md text-neutral-400 transition-colors hover:text-neutral-50 sm:flex'

const fadeClassName = 'pointer-events-none absolute inset-y-0 w-8 from-background'

// Scrolls sideways by touch or trackpad. On wider screens arrows page through it as well.
// An edge with more behind it fades into the background it sits on.
export function HorizontalScroller({ label, previousLabel, nextLabel, className, children }: HorizontalScrollerProps) {
  const scrollerRef = useRef<HTMLDivElement>(null)
  const [edges, setEdges] = useState({ atStart: true, atEnd: true })

  function updateEdges() {
    const scroller = scrollerRef.current

    if (!scroller) {
      return
    }

    setEdges({
      atStart: scroller.scrollLeft <= 1,
      atEnd: scroller.scrollLeft + scroller.clientWidth >= scroller.scrollWidth - 1,
    })
  }

  useEffect(() => {
    const scroller = scrollerRef.current

    if (!scroller) {
      return
    }

    const observer = new ResizeObserver(updateEdges)

    observer.observe(scroller)

    return () => {
      observer.disconnect()
    }
  }, [])

  function page(direction: 1 | -1) {
    const scroller = scrollerRef.current

    if (!scroller) {
      return
    }

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    scroller.scrollBy({
      left: direction * scroller.clientWidth * 0.8,
      behavior: reducedMotion ? 'auto' : 'smooth',
    })
  }

  return (
    <div className="relative">
      <div
        ref={scrollerRef}
        role="region"
        aria-label={label}
        tabIndex={0}
        // relative keeps positioned content inside, such as screen reader text.
        // Without it that content escapes the scrolling and widens the whole page.
        className={cn('relative overflow-x-auto overscroll-x-contain [scrollbar-width:thin]', className)}
        onScroll={updateEdges}
      >
        {children}
      </div>

      {!edges.atStart && <div aria-hidden="true" className={cn(fadeClassName, 'left-0 bg-linear-to-r')} />}
      {!edges.atEnd && <div aria-hidden="true" className={cn(fadeClassName, 'right-0 bg-linear-to-l')} />}

      {!edges.atStart && (
        <button
          type="button"
          aria-label={previousLabel}
          className={cn(arrowClassName, '-left-6')}
          onClick={() => {
            page(-1)
          }}
        >
          <ChevronLeft aria-hidden="true" strokeWidth={2} className="size-4" />
        </button>
      )}

      {!edges.atEnd && (
        <button
          type="button"
          aria-label={nextLabel}
          className={cn(arrowClassName, '-right-6')}
          onClick={() => {
            page(1)
          }}
        >
          <ChevronRight aria-hidden="true" strokeWidth={2} className="size-4" />
        </button>
      )}
    </div>
  )
}
