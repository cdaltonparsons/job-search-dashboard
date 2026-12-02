import type { ApplicationStatus } from './status'

/**
 * One job application.
 *
 * - `id` has no column in the CSV. The data files carry a synthetic one so
 *   lists have a stable key and routes can link to /applications/:id.
 * - `status` is one of seven known values (see status.ts), so a `switch` over
 *   it can be checked for exhaustiveness. The tracker's original wording, like
 *   "Applied - viewed by employer", is kept in `statusDetail`.
 */
export interface JobApplication {
  id: string
  company: string
  role: string
  /** ISO date, e.g. "2026-08-26", or '' for leads you haven't applied to yet. */
  dateApplied: string
  source: string
  status: ApplicationStatus
  /** The tracker's free-text status, shown on the detail page. */
  statusDetail: string
  /** ISO date of the most recent change to this application. */
  lastUpdate: string
  notes: string
}

/**
 * What the detail page's edit form may change. `Pick` builds it from
 * JobApplication, so if `notes` were ever renamed or retyped there, this would
 * follow, or fail to compile, instead of silently drifting.
 */
export type EditableFields = Pick<JobApplication, 'status' | 'notes'>
