import { isApplicationStatus, type ApplicationStatus } from '../status'

export type SortOrder = 'asc' | 'desc'

/** A status to filter by, or 'all' for no filter. */
export type StatusFilter = ApplicationStatus | 'all'

/** Type guard for values read from a <select> or the URL. */
export function isSortOrder(value: string): value is SortOrder {
  return value === 'asc' || value === 'desc'
}

/** Type guard for values read from a <select> or the URL. */
export function isStatusFilter(value: string): value is StatusFilter {
  return value === 'all' || isApplicationStatus(value)
}
