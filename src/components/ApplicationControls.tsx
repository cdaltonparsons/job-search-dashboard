/**
 * Filter (by status) and sort (by date) controls that sit above the JobList
 * table.
 *
 * This component owns no state. App.tsx holds the current values and decides
 * what they mean; this component displays them and reports changes.
 *
 * Angular note: there's no [(ngModel)] here. Each control gets a `value` from
 * props and an `onChange` that calls back to the parent.
 */
export interface ApplicationControlsProps {
  /** Free-text search over company and role. */
  query: string
  onQueryChange: (query: string) => void
  /** The distinct status values to offer, derived from the data in App.tsx. */
  statuses: string[]
  /** The selected status, or the sentinel `'all'` for no filter. */
  statusFilter: string
  onStatusFilterChange: (status: string) => void
  sortOrder: 'asc' | 'desc'
  onSortOrderChange: (order: 'asc' | 'desc') => void
}

export function ApplicationControls({
  query,
  onQueryChange,
  statuses,
  statusFilter,
  onStatusFilterChange,
  sortOrder,
  onSortOrderChange,
}: ApplicationControlsProps) {
  return (
    <div className="application-controls">
      <label>
        Search
        <input
          type="search"
          value={query}
          placeholder="Company or role"
          onChange={(e) => onQueryChange(e.target.value)}
        />
      </label>
      <label>
        Status
        <select value={statusFilter} onChange={(e) => onStatusFilterChange(e.target.value)}>
          <option value="all">All statuses</option>
          {statuses.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      </label>
      <label>
        Date applied
        <select
          value={sortOrder}
          // The cast is safe because the only options below are 'desc' and 'asc'.
          onChange={(e) => onSortOrderChange(e.target.value as 'asc' | 'desc')}
        >
          <option value="desc">Newest first</option>
          <option value="asc">Oldest first</option>
        </select>
      </label>
    </div>
  )
}
