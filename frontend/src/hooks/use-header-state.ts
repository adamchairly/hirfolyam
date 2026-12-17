import { type RefObject, useEffect, useState } from 'react'

type HeaderState = 'top' | 'scrolled' | 'pinned' | 'leaving'

// Near the top the header stays in its place.
const topOffset = 30
// How far the reader has to scroll in one direction before the header follows.
const turnDistance = 50

// The header scrolls away with the page, and is pinned to the top when the reader scrolls back up.
// On the way down it is 'leaving' until its closing animation ends.
export function useHeaderState(headerRef: RefObject<HTMLElement | null>) {
  const [state, setState] = useState<HeaderState>('top')

  useEffect(() => {
    const header = headerRef.current
    let current: HeaderState = 'top'
    let lastY = Math.max(0, window.scrollY)
    // Where the reader last turned to scroll down, and to scroll up.
    let downStart = lastY
    let upStart = lastY
    // Where the header ends when it is not pinned. Above this the page itself shows it, so pinning or unpinning would make it jump.
    let headerEnd = 0
    let frame = 0

    function change(next: HeaderState) {
      if (next !== current) {
        current = next
        setState(next)
      }
    }

    function shouldPin(y: number) {
      return upStart > y + turnDistance && y >= headerEnd
    }

    function update() {
      frame = 0

      const y = Math.max(0, window.scrollY)
      let next = current

      if (header && (current === 'top' || current === 'scrolled')) {
        headerEnd = y + header.getBoundingClientRect().bottom
      }

      if (y > lastY) {
        upStart = y

        if (y > downStart + turnDistance) {
          if (current === 'top') {
            next = 'scrolled'
          } else if (current === 'pinned' && y >= headerEnd) {
            next = 'leaving'
          }
        }
      } else if (y < lastY) {
        downStart = y

        if (current === 'scrolled' && shouldPin(y)) {
          next = 'pinned'
        }
      }

      if (y <= topOffset) {
        next = 'top'
      }

      lastY = y
      change(next)
    }

    function handleAnimationEnd(event: AnimationEvent) {
      // Animations inside the header bubble up here too.
      if (event.target === header && current === 'leaving') {
        // The reader may have turned back up while the header was leaving.
        change(shouldPin(lastY) ? 'pinned' : 'scrolled')
      }
    }

    function scheduleUpdate() {
      if (!frame) {
        frame = window.requestAnimationFrame(update)
      }
    }

    window.addEventListener('scroll', scheduleUpdate, { passive: true })
    header?.addEventListener('animationend', handleAnimationEnd)

    return () => {
      window.removeEventListener('scroll', scheduleUpdate)
      header?.removeEventListener('animationend', handleAnimationEnd)
      window.cancelAnimationFrame(frame)
    }
  }, [headerRef])

  return state
}
