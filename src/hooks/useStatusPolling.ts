import { useEffect, useState } from 'react'

/**
 * Simulates "live status polling": every few seconds it pretends to ask a
 * server whether this application's status changed, and records when it last
 * checked. A real version would fetch here.
 *
 * Returns the time of the last check, or null before the first one.
 */
export function useStatusPolling(id: string | undefined, intervalMs = 3000): Date | null {
  const [lastChecked, setLastChecked] = useState<Date | null>(null)

  useEffect(() => {
    if (!id) return

    const timerId = setInterval(() => {
      console.log(`[poll] checking status for ${id}`)
      setLastChecked(new Date())
    }, intervalMs)

    // Phase 5 fix: the cleanup function. React calls it when the component
    // unmounts (you leave the detail page), and before re-running this effect
    // because `id` or `intervalMs` changed. Without it, every interval ever
    // started kept running, holding on to `id` and `setLastChecked` long after
    // the page was gone. In development, StrictMode mounts, cleans up, and
    // mounts again, so a missing cleanup shows up immediately as two timers.
    return () => clearInterval(timerId)
  }, [id, intervalMs])

  return lastChecked
}
