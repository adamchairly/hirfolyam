import { useEffect, useState } from 'react'

type HeaderState = 'top' | 'scrolled' | 'pinned'

// Near the top the header stays in its place.
const topOffset = 30
// How far the reader has to scroll in one direction before the header follows.
const turnDistance = 50

// The header scrolls away with the page, and is pinned to the top when the reader scrolls back up.
export function useHeaderPinned() {
  const [state, setState] = useState<HeaderState>('top')

  useEffect(() => {
    let current: HeaderState = 'top'
    let lastY = Math.max(0, window.scrollY)
    // Where the reader last turned to scroll down, and to scroll up.
    let downStart = lastY
    let upStart = lastY
    let frame = 0

    function update() {
      frame = 0

      const y = Math.max(0, window.scrollY)
      let next = current

      if (y > lastY) {
        upStart = y

        if (current !== 'scrolled' && y > downStart + turnDistance) {
          next = 'scrolled'
        }
      } else if (y < lastY) {
        downStart = y

        if (current === 'scrolled' && upStart > y + turnDistance) {
          next = 'pinned'
        }
      }

      if (y <= topOffset) {
        next = 'top'
      }

      lastY = y

      if (next !== current) {
        current = next
        setState(next)
      }
    }

    function scheduleUpdate() {
      if (!frame) {
        frame = window.requestAnimationFrame(update)
      }
    }

    window.addEventListener('scroll', scheduleUpdate, { passive: true })

    return () => {
      window.removeEventListener('scroll', scheduleUpdate)
      window.cancelAnimationFrame(frame)
    }
  }, [])

  return state === 'pinned'
}
