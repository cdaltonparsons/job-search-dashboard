/**
 * One row from data/job_applications.csv, modeled as a typed object.
 *
 * Notes for later phases:
 * - `status` stays a plain `string` for now. Phase 6 tightens it to a
 *   discriminated union so a `switch` over it can be exhaustiveness-checked.
 * - `id` has no column in the CSV. Real datasets have a stable key; we add a
 *   synthetic one so lists have something reorder-safe to key on (Phase 1
 *   self-check) and so Phase 4 can route to /applications/:id.
 */
export interface JobApplication {
  id: string
  company: string
  role: string
  /** ISO date, e.g. "2026-08-26". Kept as a string; parse to a Date when needed. */
  dateApplied: string
  source: string
  status: string
  /** ISO date of the most recent change to this application. */
  lastUpdate: string
  notes: string
}
