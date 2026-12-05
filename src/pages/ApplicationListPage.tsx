import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'
import { ApplicationControls } from '../components/ApplicationControls'
import { JobList } from '../components/JobList'
import { PageHeading } from '../components/PageHeading'
import { StatusSummary } from '../components/StatusSummary'
import { useApplications } from '../hooks/useApplications'
import {
  isSortOrder,
  isStatusFilter,
  type SortOrder,
  type StatusFilter,
} from '../utils/listFilters'
import { summarizeApplications } from '../utils/summarizeApplications'

/**
 * The list view at "/".
 *
 * The filter and sort live in the URL (?status=rejected&sort=asc) instead of
 * useState. That way they survive a trip to a detail page and back, a refresh
 * keeps them, and a filtered view can be bookmarked or shared. Default values
 * are left out of the URL so the plain list stays at "/".
 *
 * The search text is plain useState instead. It changes on every keystroke,
 * and putting it in the URL would rewrite the address and re-render the whole
 * router tree each time. The cost: it resets when you leave the page.
 */
export function ApplicationListPage() {
  const { applications } = useApplications()
  const [searchParams, setSearchParams] = useSearchParams()
  const [query, setQuery] = useState('')

  // The URL is user input: anyone can type ?status=banana. The type guards turn
  // an arbitrary string into the narrow type, or fall back to the default.
  const statusParam = searchParams.get('status') ?? ''
  const statusFilter: StatusFilter = isStatusFilter(statusParam) ? statusParam : 'all'
  const sortParam = searchParams.get('sort') ?? ''
  const sortOrder: SortOrder = isSortOrder(sortParam) ? sortParam : 'desc'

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

  // Phase 5 fix: useMemo caches the result and only recomputes when
  // `applications` is a different array than last render (compared with
  // Object.is, so by reference). Typing changes `query`, not `applications`,
  // so keystrokes now reuse the cached summary.
  //
  // Honest caveat: with a few hundred rows this is cheap, and the memo mostly
  // matters as the Phase 5 example (it was measured with a simulated 40 ms
  // cost). It would earn its keep for real with thousands of rows or heavier
  // math, which is the question to ask before reaching for useMemo.
  //
  // The filtering and sorting below are deliberately NOT memoized. They depend
  // on `query`, so they have to rerun on every keystroke anyway, and a few
  // hundred rows is cheap. useMemo there would add code without saving work.
  const summary = useMemo(() => summarizeApplications(applications), [applications])

  const normalizedQuery = query.trim().toLowerCase()
  const visibleApplications = applications
    .filter((app) => statusFilter === 'all' || app.status === statusFilter)
    .filter(
      (app) =>
        normalizedQuery === '' ||
        app.company.toLowerCase().includes(normalizedQuery) ||
        app.role.toLowerCase().includes(normalizedQuery),
    )
    // `.sort` mutates its array. That's safe here because `.filter` returned a new one.
    .sort((a, b) => {
      if (a.dateApplied < b.dateApplied) return sortOrder === 'asc' ? -1 : 1
      if (a.dateApplied > b.dateApplied) return sortOrder === 'asc' ? 1 : -1
      return 0
    })

  const sortDescription = sortOrder === 'desc' ? 'newest first' : 'oldest first'

  return (
    <>
      <PageHeading>Applications</PageHeading>
      <StatusSummary summary={summary} />
      <ApplicationControls
        query={query}
        onQueryChange={setQuery}
        statusFilter={statusFilter}
        onStatusFilterChange={(status) => updateParam('status', status, 'all')}
        sortOrder={sortOrder}
        onSortOrderChange={(order) => updateParam('sort', order, 'desc')}
      />
      {/*
        A live region: when filtering or searching changes the count, screen
        readers announce the new text after the user pauses. Without it, the
        table changes silently for anyone who can't see it. The element must
        stay mounted (only its text changes), or there's nothing to announce from.
      */}
      <p role="status" className="result-count">
        Showing {visibleApplications.length} of {applications.length} applications
      </p>
      <JobList
        applications={visibleApplications}
        caption={`Job applications, sorted by date applied, ${sortDescription}`}
      />
    </>
  )
}
