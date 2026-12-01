import { useSearchParams } from 'react-router'
import { ApplicationControls } from '../components/ApplicationControls'
import { JobList } from '../components/JobList'
import { useApplications } from '../hooks/useApplications'

/**
 * The list view at "/".
 *
 * The filter and sort live in the URL (?status=Rejected&sort=asc) instead of
 * useState. That way they survive a trip to a detail page and back, a refresh
 * keeps them, and a filtered view can be bookmarked or shared. Default values
 * are left out of the URL so the plain list stays at "/".
 */
export function ApplicationListPage() {
  const { applications } = useApplications()
  const [searchParams, setSearchParams] = useSearchParams()

  const statusFilter = searchParams.get('status') ?? 'all'
  // Anything other than 'asc' in the URL (missing, or edited by hand) means newest first.
  const sortOrder = searchParams.get('sort') === 'asc' ? 'asc' : 'desc'

  function updateParam(name: string, value: string, defaultValue: string) {
    setSearchParams(
      (previous) => {
        const next = new URLSearchParams(previous)
        if (value === defaultValue) {
          next.delete(name)
        } else {
          next.set(name, value)
        }
        return next
      },
      // Replace the history entry, so Back leaves the page instead of undoing
      // each filter change.
      { replace: true },
    )
  }

  const statuses = [...new Set(applications.map((app) => app.status))].sort()
  // A status typed into the URL may not match any application. Keep it in the
  // dropdown so the select shows what's actually filtering the list.
  if (statusFilter !== 'all' && !statuses.includes(statusFilter)) {
    statuses.push(statusFilter)
  }

  const visibleApplications = applications
    .filter((app) => statusFilter === 'all' || app.status === statusFilter)
    // `.sort` mutates its array. That's safe here because `.filter` returned a new one.
    .sort((a, b) => {
      if (a.dateApplied < b.dateApplied) return sortOrder === 'asc' ? -1 : 1
      if (a.dateApplied > b.dateApplied) return sortOrder === 'asc' ? 1 : -1
      return 0
    })

  return (
    <>
      <h1>Applications</h1>
      <ApplicationControls
        statuses={statuses}
        statusFilter={statusFilter}
        onStatusFilterChange={(status) => updateParam('status', status, 'all')}
        sortOrder={sortOrder}
        onSortOrderChange={(order) => updateParam('sort', order, 'desc')}
      />
      <JobList applications={visibleApplications} />
    </>
  )
}
