interface PageHeadingProps {
  /** The page's visible heading, also used for the browser tab title. */
  children: string
}

const SITE_NAME = 'Job Application Dashboard'

/**
 * The <h1> for a page, plus its browser tab title.
 *
 * - Title: React 19 hoists a <title> rendered anywhere into <head>. Before
 *   this, every route was titled "vite-scaffold", so tabs, history, and the
 *   first thing a screen reader announces were all the same (WCAG 2.4.2,
 *   Page Titled).
 * - tabIndex={-1}: lets RouteFocus move focus here after a navigation without
 *   adding the heading to the Tab order. Headings aren't focusable otherwise.
 */
export function PageHeading({ children }: PageHeadingProps) {
  return (
    <>
      <title>{`${children} · ${SITE_NAME}`}</title>
      <h1 tabIndex={-1}>{children}</h1>
    </>
  )
}
