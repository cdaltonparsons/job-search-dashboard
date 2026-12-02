import { Link, useParams } from 'react-router'
import { useApplications } from '../hooks/useApplications'
import { useStatusPolling } from '../hooks/useStatusPolling'

/**
 * The detail view at "/applications/:id".
 *
 * `useParams` reads the `:id` segment from the current URL. Its type says
 * `id` might be undefined, because TypeScript can't know which route rendered
 * this component. The `.find` below handles that case for free: no
 * application has an undefined id.
 */
export function ApplicationDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { applications } = useApplications()
  const application = applications.find((app) => app.id === id)
  // Hooks must run on every render, in the same order, so this call has to
  // come before the early return below. Passing undefined skips polling for
  // an unknown id.
  const lastChecked = useStatusPolling(application?.id)

  if (!application) {
    return (
      <>
        <h1>Application not found</h1>
        <p>No application matches “{id}”.</p>
        <p>
          <Link to="/">Back to applications</Link>
        </p>
      </>
    )
  }

  return (
    <article className="application-detail">
      <p>
        <Link to="/">← Back to applications</Link>
      </p>
      <h1>{application.company}</h1>
      <p className="detail-role">{application.role}</p>
      <dl className="detail-fields">
        <dt>Status</dt>
        <dd>{application.status}</dd>
        <dt>Date applied</dt>
        <dd>{application.dateApplied}</dd>
        <dt>Last update</dt>
        <dd>{application.lastUpdate}</dd>
        <dt>Source</dt>
        <dd>{application.source}</dd>
        <dt>Notes</dt>
        <dd>{application.notes || 'None'}</dd>
      </dl>
      <p className="poll-status">
        {lastChecked
          ? `Status last checked at ${lastChecked.toLocaleTimeString()}`
          : 'Checking for status updates…'}
      </p>
    </article>
  )
}
