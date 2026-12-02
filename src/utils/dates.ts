/**
 * Today's date as YYYY-MM-DD in the user's timezone. `toISOString()` would use
 * UTC, which is already tomorrow during a US evening.
 */
export function getLocalToday(): string {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${now.getFullYear()}-${month}-${day}`
}
