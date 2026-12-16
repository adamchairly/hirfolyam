import { useLayoutEffect } from 'react'
import { useLocation } from 'react-router-dom'

// Every page starts at the top, also when going back. The layout effect runs before the new page is painted.
export function ScrollReset() {
  const { pathname } = useLocation()

  useLayoutEffect(() => {
    window.history.scrollRestoration = 'manual'
  }, [])

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname])

  return null
}
