import { Link } from 'react-router'

/** Rendered by the catch-all `*` route for any URL no other route matches. */
export function NotFoundPage() {
  return (
    <>
      <h1>Page not found</h1>
      <p>
        <Link to="/">Back to applications</Link>
      </p>
    </>
  )
}
