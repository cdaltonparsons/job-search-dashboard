import { Link, useParams } from 'react-router'
import { EditApplicationForm } from '../components/EditApplicationForm'
import { PageHeading } from '../components/PageHeading'
import { StatusBadge } from '../components/StatusBadge'
import { useApplications } from '../hooks/useApplications'
import { useStatusPolling } from '../hooks/useStatusPolling'
import { STATUS_LABELS } from '../status'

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
  const { applications, updateApplication } = useApplications()
  const application = applications.find((app) => app.id === id)
  // Hooks must run on every render, in the same order, so this call has to
  // come before the early return below. Passing undefined skips polling for
  // an unknown id.
  const lastChecked = useStatusPolling(application?.id)

  if (!application) {
    return (
      <>
        <PageHeading>Application not found</PageHeading>
        <p>No application matches “{id}”.</p>
        <p>
          <Link to="/">Back to applications</Link>
        </p>
      </>
    )
  }

  // Show the tracker's original wording only when it adds something beyond
  // the badge, e.g. "Applied - viewed by employer" next to "Applied".
  const showDetail = application.statusDetail !== STATUS_LABELS[application.status]

  return (
    <article className="application-detail">
      <p>
        <Link to="/">
          {/* Decorative: without aria-hidden, screen readers say "left arrow". */}
          <span aria-hidden="true">← </span>Back to applications
        </Link>
      </p>
      <PageHeading>{application.company}</PageHeading>
      <p className="detail-role">{application.role}</p>
      <dl className="detail-fields">
        <dt>Status</dt>
        <dd>
          <StatusBadge status={application.status} />
          {showDetail && <span className="status-detail">{application.statusDetail}</span>}
        </dd>
        <dt>Date applied</dt>
        <dd>{application.dateApplied || 'Not applied yet'}</dd>
        <dt>Last update</dt>
        <dd>{application.lastUpdate}</dd>
        <dt>Source</dt>
        <dd>{application.source}</dd>
        <dt>Notes</dt>
        <dd>{application.notes || 'None'}</dd>
      </dl>
      <EditApplicationForm
        key={application.id}
        application={application}
        onSave={(changes) => updateApplication(application.id, changes)}
      />
      <p className="poll-status">
        {lastChecked
          ? `Status last checked at ${lastChecked.toLocaleTimeString()}`
          : 'Checking for status updates…'}
      </p>
    </article>
  )
}
