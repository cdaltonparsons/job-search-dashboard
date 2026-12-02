import { Link } from 'react-router'
import type { JobApplication } from '../types'
import { StatusBadge } from './StatusBadge'

interface JobRowProps {
  application: JobApplication
}

/**
 * Renders a single job application as a table row: a <tr> containing one <td>
 * per column in JobList's <thead>, in the same order.
 *
 * The company name links to the detail page. <Link> renders a real <a href>,
 * so middle-click, "open in new tab", and keyboard focus all work. On a normal
 * click, React Router intercepts it and changes the URL without a page reload.
 */
export function JobRow({ application }: JobRowProps) {
  return (
    <tr>
      <td>
        <Link to={`/applications/${application.id}`}>{application.company}</Link>
      </td>
      <td>{application.role}</td>
      <td>{application.dateApplied}</td>
      <td>
        <StatusBadge status={application.status} />
      </td>
      <td>{application.source}</td>
    </tr>
  )
}
