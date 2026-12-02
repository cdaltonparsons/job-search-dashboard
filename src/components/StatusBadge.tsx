import { STATUS_LABELS, statusTone, type ApplicationStatus } from '../status'

interface StatusBadgeProps {
  status: ApplicationStatus
}

/**
 * A colored label for a status. The prop is ApplicationStatus, not string, so
 * passing raw tracker text like "Likely rejected" is a compile error, and the
 * label and color lookups below can't miss.
 */
export function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <span className={`status-badge status-badge--${statusTone(status)}`}>
      {STATUS_LABELS[status]}
    </span>
  )
}
