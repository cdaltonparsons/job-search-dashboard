import { assertNever } from './utils/assertNever'

/**
 * Every status an application can be in, in pipeline order.
 *
 * `as const` makes this a readonly tuple of literal strings instead of a
 * `string[]`, and `ApplicationStatus` below is derived from it. That way the
 * list (for dropdowns and loops at runtime) and the type (for the compiler)
 * can never disagree, because there's only one source.
 *
 * The brief suggests four statuses. Real tracker data needed seven:
 *   planned    - lead saved or resume tailored, not applied yet
 *   withdrawn  - you stopped (withdrew, not pursuing, scam)
 *   closed     - the employer stopped (posting filled, closed, on hold)
 */
export const APPLICATION_STATUSES = [
  'planned',
  'applied',
  'interviewing',
  'offer',
  'rejected',
  'withdrawn',
  'closed',
] as const

/** 'planned' | 'applied' | 'interviewing' | 'offer' | 'rejected' | 'withdrawn' | 'closed' */
export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number]

/**
 * Display text for each status. Typing it as `Record<ApplicationStatus, string>`
 * makes a missing (or misspelled) status a compile error, the same safety as an
 * exhaustive switch, for plain lookup tables.
 */
export const STATUS_LABELS: Record<ApplicationStatus, string> = {
  planned: 'Planned',
  applied: 'Applied',
  interviewing: 'Interviewing',
  offer: 'Offer',
  rejected: 'Rejected',
  withdrawn: 'Withdrawn',
  closed: 'Closed',
}

/**
 * Type guard: narrows a plain string (from a URL, a <select>, or JSON) to
 * ApplicationStatus. The `value is ApplicationStatus` return type is what lets
 * the caller use `value` as an ApplicationStatus inside an `if`.
 */
export function isApplicationStatus(value: string): value is ApplicationStatus {
  // `includes` on a readonly tuple of literals only accepts those literals, so
  // widen it to readonly string[] to ask "is this arbitrary string in here?".
  return (APPLICATION_STATUSES as readonly string[]).includes(value)
}

/**
 * Maps the tracker's free-text status ("Applied - viewed by employer",
 * "Not pursuing - scam", ...) to one of the seven statuses.
 *
 * Order matters: "Applied - next step requested" must hit the interviewing
 * rule before the applied fallback, and "Resume tailored - not yet applied"
 * must hit planned before anything matches "applied".
 */
export function normalizeStatus(raw: string): ApplicationStatus {
  const text = raw.trim().toLowerCase()
  if (isApplicationStatus(text)) return text
  if (text.startsWith('offer')) return 'offer'
  if (text.includes('reject')) return 'rejected'
  if (text.startsWith('withdrawn') || text.startsWith('not pursuing')) return 'withdrawn'
  if (text.startsWith('closed') || text.startsWith('on hold')) return 'closed'
  if (/interview|phone screen|recruiter contact|next step/.test(text)) return 'interviewing'
  if (/not yet applied|queued|needs your input|resume tailored/.test(text)) return 'planned'
  // "Applied - ...", "Sent - no reply", and anything unrecognized. The
  // original text survives in `statusDetail`, so nothing is lost.
  return 'applied'
}

/** Whether the employer has responded in some way. */
export function isEmployerResponse(status: ApplicationStatus): boolean {
  switch (status) {
    case 'interviewing':
    case 'offer':
    case 'rejected':
    case 'closed':
      return true
    case 'planned':
    case 'applied':
    case 'withdrawn':
      return false
    default:
      // Add an eighth status without a case above and this line stops compiling.
      return assertNever(status)
  }
}

export type StatusTone = 'neutral' | 'active' | 'positive' | 'negative' | 'muted'

/** Which color family a status badge uses. */
export function statusTone(status: ApplicationStatus): StatusTone {
  switch (status) {
    case 'planned':
    case 'applied':
      return 'neutral'
    case 'interviewing':
      return 'active'
    case 'offer':
      return 'positive'
    case 'rejected':
      return 'negative'
    case 'withdrawn':
    case 'closed':
      return 'muted'
    default:
      return assertNever(status)
  }
}
