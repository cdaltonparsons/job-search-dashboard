import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router'

/**
 * Moves focus to the new page's <h1> after a client-side navigation.
 *
 * A full page load resets focus and screen readers announce the new page. A
 * React Router navigation does neither: the link you activated is removed from
 * the DOM, focus falls back to <body>, and a screen reader says nothing.
 * Focusing the heading announces where you are and starts the Tab order there.
 *
 * Its own component, not code in Layout, because it needs useLocation, which
 * re-renders on every URL change. In Layout that would re-render the whole
 * shell on each navigation (see the Phase 5 note there). Here only this tiny
 * component re-renders, and it renders nothing.
 */
export function RouteFocus() {
  const { pathname } = useLocation()
  const previousPathname = useRef(pathname)

  useEffect(() => {
    // Same path: the first load (let the browser handle it), StrictMode's
    // second run of this effect, or a query-string change like ?status=offer,
    // where moving focus away from the filter you're using would be hostile.
    if (previousPathname.current === pathname) return
    previousPathname.current = pathname
    document.querySelector<HTMLElement>('main h1')?.focus()
  }, [pathname])

  return null
}
