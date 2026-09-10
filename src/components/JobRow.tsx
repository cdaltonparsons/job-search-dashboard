import type { JobApplication } from '../types'

interface JobRowProps {
  application: JobApplication
}

/**
 * Renders a single job application as a table row: a <tr> containing one <td>
 * per column in JobList's <thead>.
 *
 * TODO (you implement this):
 * 1. Destructure the fields you need off `application`.
 * 2. Return a <tr> with a <td> for each header column, in the SAME order as
 *    the <thead> in JobList: company, role, date applied, status, source.
 * 3. Render the raw strings for now — no formatting logic yet. (Formatting
 *    `dateApplied` into something friendlier is a good follow-up once it
 *    renders correctly.)
 * 4. Do NOT set a `key` in here. `key` belongs on the element that JobList
 *    maps over, not inside this component.
 *
 * Angular note: there's no template here and no *ngFor. This function returns
 * markup directly; JobList will call it once per row via `.map()`.
 */
export function JobRow({ application }: JobRowProps) {
  return (
    <tr>
      {/* Worked example — one cell. Replace the rest of the row yourself. */}
      <td>{application.company}</td>
      {/* TODO: role, date applied, status, source */}
      <td>{application.role}</td>
      <td>{application.dateApplied}</td>
      <td>{application.status}</td>
      <td>{application.source}</td>
    </tr>
  )
}
