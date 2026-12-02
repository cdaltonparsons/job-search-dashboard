import { APPLICATION_STATUSES, isEmployerResponse, type ApplicationStatus } from '../status'
import type { JobApplication } from '../types'

export interface ApplicationSummary {
  total: number
  /** Applications the employer has responded to in some way. */
  heardBack: number
  /** Counts for each status that has any, in pipeline order. */
  byStatus: { status: ApplicationStatus; count: number }[]
}

/** Totals and per-status counts for the summary bar above the list. */
export function summarizeApplications(applications: JobApplication[]): ApplicationSummary {
  const counts = new Map<ApplicationStatus, number>()
  for (const app of applications) {
    counts.set(app.status, (counts.get(app.status) ?? 0) + 1)
  }

  return {
    total: applications.length,
    heardBack: applications.filter((app) => isEmployerResponse(app.status)).length,
    byStatus: APPLICATION_STATUSES.map((status) => ({
      status,
      count: counts.get(status) ?? 0,
    })).filter(({ count }) => count > 0),
  }
}
