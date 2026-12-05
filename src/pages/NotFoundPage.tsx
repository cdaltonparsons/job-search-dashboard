import { Link } from 'react-router'
import { PageHeading } from '../components/PageHeading'

/** Rendered by the catch-all `*` route for any URL no other route matches. */
export function NotFoundPage() {
  return (
    <>
      <PageHeading>Page not found</PageHeading>
      <p>
        <Link to="/">Back to applications</Link>
      </p>
    </>
  )
}
