import type { ChangeEvent } from 'react'
import { APPLICATION_STATUSES, STATUS_LABELS } from '../status'
import {
  isSortOrder,
  isStatusFilter,
  type SortOrder,
  type StatusFilter,
} from '../utils/listFilters'

/**
 * Search, filter (by status), and sort (by date) controls that sit above the
 * JobList table.
 *
 * This component owns no state. The list page holds the current values and
 * decides what they mean; this component displays them and reports changes.
 *
 * Angular note: there's no [(ngModel)] here. Each control gets a `value` from
 * props and an `onChange` that calls back to the parent.
 */
export interface ApplicationControlsProps {
  /** Free-text search over company and role. */
  query: string
  onQueryChange: (query: string) => void
  statusFilter: StatusFilter
  onStatusFilterChange: (status: StatusFilter) => void
  sortOrder: SortOrder
  onSortOrderChange: (order: SortOrder) => void
}

export function ApplicationControls({
  query,
  onQueryChange,
  statusFilter,
  onStatusFilterChange,
  sortOrder,
  onSortOrderChange,
}: ApplicationControlsProps) {
  // Phase 6: typed handlers. `event.target.value` is always a plain string, so
  // a type guard checks it before it's passed on as the narrower type. The old
  // version used `value as 'asc' | 'desc'`, a cast that would have accepted
  // anything.
  function handleStatusChange(event: ChangeEvent<HTMLSelectElement>) {
    const { value } = event.target
    if (isStatusFilter(value)) onStatusFilterChange(value)
  }

  function handleSortChange(event: ChangeEvent<HTMLSelectElement>) {
    const { value } = event.target
    if (isSortOrder(value)) onSortOrderChange(value)
  }

  return (
    <div className="application-controls">
      <label>
        Search
        <input
          type="search"
          value={query}
          placeholder="Company or role"
          onChange={(event) => onQueryChange(event.target.value)}
        />
      </label>
      <label>
        Status
        <select value={statusFilter} onChange={handleStatusChange}>
          <option value="all">All statuses</option>
          {APPLICATION_STATUSES.map((status) => (
            <option key={status} value={status}>
              {STATUS_LABELS[status]}
            </option>
          ))}
        </select>
      </label>
      <label>
        Date applied
        <select value={sortOrder} onChange={handleSortChange}>
          <option value="desc">Newest first</option>
          <option value="asc">Oldest first</option>
        </select>
      </label>
    </div>
  )
}
