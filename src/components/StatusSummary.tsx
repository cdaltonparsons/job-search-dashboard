import { memo } from 'react'
import { STATUS_LABELS } from '../status'
import type { ApplicationSummary } from '../utils/summarizeApplications'

interface StatusSummaryProps {
  summary: ApplicationSummary
}

/**
 * Summary bar: total, how many heard back, and the count for each status.
 *
 * Phase 5 fix: `memo` makes React skip re-rendering this component when its
 * props are the same (by reference) as last time. The parent re-renders on
 * every keystroke, but `summary` comes from useMemo and keeps the same
 * reference, so the Profiler shows this component as "did not render".
 * Without the useMemo upstream, `memo` here would do nothing: every render
 * would pass a brand-new summary object.
 */
export const StatusSummary = memo(function StatusSummary({ summary }: StatusSummaryProps) {
  return (
    <section className="status-summary" aria-label="Summary">
      <p>
        <strong>{summary.total}</strong> applications · <strong>{summary.heardBack}</strong> heard
        back
      </p>
      <ul>
        {summary.byStatus.map(({ status, count }) => (
          <li key={status}>
            {STATUS_LABELS[status]}: {count}
          </li>
        ))}
      </ul>
    </section>
  )
})
