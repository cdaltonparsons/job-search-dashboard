import type { JobApplication } from '../types'
import { JobRow } from './JobRow'

interface JobListProps {
  applications: JobApplication[]
}

/**
 * Renders the applications as a <table>, or a short empty-state message when
 * the list is empty.
 *
 * This compiles and renders as-is, but two things below are deliberately
 * naive. Your Phase 1 job is to fix them:
 *
 * TODO 1 — Empty state: the check below returns `null`, so an empty list
 *   renders nothing. Return a real message (e.g. a <p>) instead.
 *
 * TODO 2 — Keys: the `.map()` uses the array index as the `key`. Switch it
 *   to a stable key (`app.id`) and be able to say what breaks with index
 *   keys on a list that can reorder or lose items. That's the self-check.
 *
 * Angular note: `key` is React's version of `trackBy` — it tells the
 * reconciler which DOM nodes belong to which data item across renders.
 */
// Phase 3 note: this component doesn't need to change. Filtering and
// sorting happen in App.tsx, which decides what `applications` array to
// hand down — same reason it doesn't know about `loading`/`error` either.
export function JobList({ applications }: JobListProps) {
  if (applications.length === 0) {
    return <p className="empty-list">No Applications yet</p>
  }

  return (
    <table className="job-list">
      <thead>
        <tr>
          <th scope="col">Company</th>
          <th scope="col">Role</th>
          <th scope="col">Date applied</th>
          <th scope="col">Status</th>
          <th scope="col">Source</th>
        </tr>
      </thead>
      <tbody>
        {applications.map((application) => (
          <JobRow key={application.id} application={application} />
        ))}
      </tbody>
    </table>
  )
}
