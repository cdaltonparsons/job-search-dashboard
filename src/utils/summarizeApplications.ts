import type { JobApplication } from '../types'

export interface ApplicationSummary {
  total: number
  /** Applications whose status is anything other than "awaiting response". */
  heardBack: number
  /** Status counts, most common first. */
  byStatus: { status: string; count: number }[]
}

const AWAITING_RESPONSE = 'Applied - awaiting response'

/** Totals and per-status counts for the summary bar above the list. */
export function summarizeApplications(applications: JobApplication[]): ApplicationSummary {
  const counts = new Map<string, number>()
  for (const app of applications) {
    counts.set(app.status, (counts.get(app.status) ?? 0) + 1)
  }

  return {
    total: applications.length,
    heardBack: applications.length - (counts.get(AWAITING_RESPONSE) ?? 0),
    byStatus: [...counts]
      .map(([status, count]) => ({ status, count }))
      .sort((a, b) => b.count - a.count),
  }
}
