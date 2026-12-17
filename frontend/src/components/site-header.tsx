import { Bookmark, SlidersHorizontal } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'

import { SiteSearch } from '@/components/site-search'
import { useHeaderState } from '@/hooks/use-header-state'
import { useSourceSelection } from '@/hooks/use-source-selection'
import { categories } from '@/lib/categories'
import { cn } from '@/lib/utils'

export function SiteHeader() {
  const [searchExpanded, setSearchExpanded] = useState(false)
  const { disabledCategorySlugs } = useSourceSelection()
  const visibleCategories = categories.filter((category) => !disabledCategorySlugs.includes(category.slug))
  const headerRef = useRef<HTMLElement>(null)
  const headerState = useHeaderState(headerRef)

  // Scrolling up brings the header back, so code that scrolls the page up keeps its target below it.
  useEffect(() => {
    const header = headerRef.current

    if (!header) {
      return
    }

    const root = document.documentElement
    const observer = new ResizeObserver(() => {
      root.style.setProperty('--site-header-height', `${header.offsetHeight}px`)
    })

    observer.observe(header)

    return () => {
      observer.disconnect()
      root.style.removeProperty('--site-header-height')
    }
  }, [])

  return (
    // Only sticky while pinned: otherwise it scrolls with the page, so it leaves no empty space behind.
    <header
      ref={headerRef}
      className={cn(
        'bg-neutral-900 text-neutral-50',
        // Reduced motion shortens the animation instead of removing it, because its end is what unpins the header.
        (headerState === 'pinned' || headerState === 'leaving') && 'sticky top-0 z-30 duration-300 ease-out motion-reduce:duration-0',
        headerState === 'pinned' && 'animate-in fade-in-0 slide-in-from-top-2',
        headerState === 'leaving' && 'animate-out fade-out-0 slide-out-to-top-2 fill-mode-forwards',
      )}
    >
      <div className="relative mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-4 px-4 py-5 sm:flex sm:h-28 sm:justify-center sm:px-6 sm:py-0">
        <Link
          to="/"
          aria-label="hírfolyam főoldal"
          className={cn(
            'col-span-2 justify-self-center text-3xl font-extrabold tracking-[-0.065em] min-[400px]:text-4xl sm:text-6xl',
            searchExpanded && 'sm:hidden md:block',
          )}
        >
          hírfolyam
        </Link>

        <div className="z-10 min-w-0 sm:absolute sm:left-6">
          <SiteSearch expanded={searchExpanded} onExpandedChange={setSearchExpanded} />
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:absolute sm:right-6">
          <NavLink
            to="/sources"
            aria-label="Testreszabás"
            title="Testreszabás"
            className={({ isActive }) => cn(
              'inline-flex size-10 items-center justify-center rounded-md transition-colors',
              isActive
                ? 'bg-neutral-100 text-neutral-950'
                : 'bg-black text-neutral-100 hover:bg-neutral-800',
            )}
          >
            <SlidersHorizontal strokeWidth={1.75} className="size-5" />
          </NavLink>
          <NavLink
            to="/saved"
            aria-label="Mentett hírek"
            title="Mentett hírek"
            className={({ isActive }) => cn(
              'inline-flex size-10 items-center justify-center rounded-md transition-colors',
              isActive
                ? 'bg-neutral-100 text-neutral-950'
                : 'bg-black text-neutral-100 hover:bg-neutral-800',
            )}
          >
            <Bookmark strokeWidth={1.75} className="size-5" />
          </NavLink>
        </div>
      </div>

      <nav aria-label="Fő navigáció">
        <div className="overflow-x-auto overscroll-x-contain px-4 [scrollbar-width:thin] sm:px-6">
          <ul className="mx-auto flex w-max min-w-full justify-center gap-6 sm:min-w-0 sm:gap-8">
            <li>
              <NavLink
                to="/fresh"
                className={({ isActive }) => cn(
                  'block whitespace-nowrap border-b-2 py-3 text-sm font-semibold transition-colors',
                  isActive
                    ? 'border-neutral-100 text-neutral-50'
                    : 'border-transparent text-neutral-400 hover:border-neutral-600 hover:text-neutral-100',
                )}
              >
                Friss
              </NavLink>
            </li>

            {visibleCategories.map((category) => (
              <li key={category.slug}>
                <NavLink
                  to={`/${category.slug}`}
                  className={({ isActive }) => cn(
                    'block whitespace-nowrap border-b-2 py-3 text-sm font-semibold transition-colors',
                    isActive
                      ? 'border-neutral-100 text-neutral-50'
                      : 'border-transparent text-neutral-400 hover:border-neutral-600 hover:text-neutral-100',
                  )}
                >
                  {category.name}
                </NavLink>
              </li>
            ))}

          </ul>
        </div>
      </nav>
    </header>
  )
}
