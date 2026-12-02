import { useEffect, useRef, useState } from 'react'

/**
 * The state of a request, as a discriminated union: three object shapes that
 * share a literal `status` field (the "discriminant").
 *
 * Compare the old `{ data, loading, error }`. With three independent fields,
 * nothing stopped `loading: true` and an `error` existing at once, or `data`
 * being read before it arrived. Here those states can't be written down.
 * Checking `state.status === 'success'` narrows `state` to the one shape that
 * has `data`, and `state.data` won't compile anywhere else.
 */
export type FetchState<T> =
  { status: 'loading' } | { status: 'error'; error: Error } | { status: 'success'; data: T }

/**
 * Fetches `url` and runs the JSON through `parse`.
 *
 * Generic over T, the parsed result's type. Callers rarely write `<T>`: TS
 * infers it from `parse`'s return type, so
 * `useFetch('/x.json', parseApplications)` is a FetchState<JobApplication[]>.
 *
 * Why a `parse` function instead of `useFetch<JobApplication[]>(url)`? That
 * version could only cast the JSON (`as T`), the same unchecked promise to the
 * compiler that parseApplications.ts explains.
 */
export function useFetch<T>(url: string, parse: (json: unknown) => T): FetchState<T> {
  const [state, setState] = useState<FetchState<T>>({ status: 'loading' })

  // The effect below must re-run only when `url` changes. If `parse` were a
  // dependency, a caller passing an inline arrow function would hand over a
  // new function every render, which re-runs the effect, which fetches, which
  // sets state, which renders... an infinite request loop. A ref holds the
  // latest `parse` without being a dependency.
  const parseRef = useRef(parse)
  useEffect(() => {
    parseRef.current = parse
  })

  useEffect(() => {
    const controller = new AbortController()
    // Only matters when `url` changes after the first load. On mount the state
    // is already 'loading', so returning `previous` skips a pointless render.
    setState((previous) => (previous.status === 'loading' ? previous : { status: 'loading' }))

    async function load() {
      try {
        const res = await fetch(url, { signal: controller.signal })
        // fetch only rejects on network failure. A 404 or 500 resolves.
        if (!res.ok) {
          throw new Error(`Request for ${url} failed with status ${res.status}`)
        }
        const data = parseRef.current(await res.json())
        setState({ status: 'success', data })
      } catch (err) {
        // Aborted on purpose (unmount, or StrictMode's dev double mount). Not
        // an error, and a newer request already owns the state.
        if (controller.signal.aborted) return
        // `err` is `unknown`: JS can throw anything, not only Errors.
        setState({ status: 'error', error: err instanceof Error ? err : new Error(String(err)) })
      }
    }

    load()
    return () => controller.abort()
  }, [url])

  return state
}
