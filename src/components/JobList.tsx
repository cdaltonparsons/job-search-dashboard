import type { JobApplication } from '../types'
import { JobRow } from './JobRow'

interface JobListProps {
  applications: JobApplication[]
  /**
   * Read by screen readers as the table's name when they reach it. Visually
   * hidden, because the page heading and controls already say this on screen.
   */
  caption: string
}

/**
 * Renders the applications as a <table>, or a short empty-state message when
 * the list is empty.
 *
 * Each row is keyed by `id`, not by array index. Filtering and sorting change
 * which item sits at each index, and index keys would make React reuse a row's
 * DOM (and any state inside it) for a different application.
 *
 * Angular note: `key` is React's version of `trackBy`. It tells the
 * reconciler which DOM nodes belong to which data item across renders.
 *
 * This component doesn't filter, sort, or know about loading. The page decides
 * which `applications` to pass in.
 */
export function JobList({ applications, caption }: JobListProps) {
  if (applications.length === 0) {
    return <p className="empty-list">No applications match.</p>
  }

  return (
    <table className="job-list">
      <caption className="visually-hidden">{caption}</caption>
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
