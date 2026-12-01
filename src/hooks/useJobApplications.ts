import { useEffect, useState } from 'react'
import type { JobApplication } from '../types'

/**
 * Public demo data by default. `npm run dev` can point this at private data
 * through VITE_APPLICATIONS_URL in .env.development.local (see README.md).
 * Vite swaps `import.meta.env.*` for literal values at build time, and
 * production builds never read that file, so they always ship the demo URL.
 */
const APPLICATIONS_URL = import.meta.env.VITE_APPLICATIONS_URL ?? '/job_applications.json'

/**
 * What every consumer of the hook gets back. One object, three fields, and at
 * any moment exactly one of them is the "interesting" one:
 *   - loading true                -> still fetching, `data` not ready yet
 *   - loading false + error set   -> fetch failed
 *   - loading false + error null  -> `data` is the result (possibly an empty array)
 */
export interface UseJobApplicationsResult {
  data: JobApplication[]
  loading: boolean
  error: Error | null
}

/**
 * Loads the job applications from /job_applications.json on mount.
 *
 * This is the React equivalent of an Angular service method that returns an
 * Observable — except there's no DI container, so a component just calls this
 * hook directly. It owns its own state and its own lifecycle.
 *
 * TODO (you implement this):
 *
 * 1. State. You need to track data, loading, and error. Either:
 *      - three `useState` calls, or
 *      - one `useReducer` with a small state machine
 *    Start with `useState` unless you already see why a reducer is cleaner
 *    here. Initial values: data `[]`, loading `true`, error `null`.
 *
 *    The three calls below are fixed versions of your draft — the syntax
 *    had a couple of easy-to-hit gotchas worth naming:
 *
 *      - The state's TYPE is a generic argument to `useState` itself —
 *        `useState<JobApplication[]>([])` — not a type annotation inside
 *        the destructuring. `const [x: JobApplication[], setX] = ...` isn't
 *        legal JS/TS destructuring syntax (array or object); the `: Type`
 *        annotation form only works on a plain variable declaration like
 *        `const x: JobApplication[] = ...`.
 *      - If you skip the generic, TS infers the type from the initial
 *        value instead. `useState([])` infers `never[]` — an array TS
 *        will never let you put anything into — not `JobApplication[]`.
 *        That's why data and error below get an explicit `<...>` even
 *        though `useState(true)` for `loading` doesn't need one (a plain
 *        `boolean` is fully inferrable from `true`).
 *      - `boolean` (lowercase) is the primitive type. `Boolean` (capital)
 *        is a different, rarely-useful wrapper-object type — a common trip
 *        coming from a language where the class name and primitive type
 *        share a name.
 *      - `useState(false)` takes a plain value as its argument. `{false}`
 *        is an object-literal attempt at a shorthand property named
 *        `false`, which isn't legal — `false` is a reserved keyword, not
 *        an identifier — so that one was a syntax error, not just a type
 *        error.
 *
 *    One more thing to notice: `loading` starts `true`, not `false`. The
 *    effect below fires a fetch as soon as this hook runs, so the component
 *    is already "loading" on its very first render — there's no tick where
 *    it's both "not loading" and "no data yet".
 */
export function useJobApplications(): UseJobApplicationsResult {
  const [data, setData] = useState<JobApplication[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  /*
   * 2. The fetch, inside a `useEffect`.
   *
   *    `useEffect(setup, deps)` schedules `setup` to run after React has
   *    committed this render to the screen — not during render itself.
   *    That matters here: `fetch` is a side effect (it talks to the
   *    outside world), and side effects don't belong in the render body,
   *    which React may call more than once per commit (e.g. in
   *    StrictMode dev double-invoking) and which must stay pure.
   *
   *    Fill in the body below:
   *      - `fetch('/job_applications.json')`
   *      - check `res.ok` — a 404/500 resolves the promise fine, it does
   *        NOT reject it. `fetch` only rejects on network-level failure.
   *        So: `if (!res.ok) throw new Error(...)` yourself.
   *      - `await res.json()` and pass it to `setData`
   *      - on any failure (thrown above, or a real network error), pass
   *        it to `setError`
   *      - either way — success or failure — call `setLoading(false)`
   *
   *    Note the effect callback passed to `useEffect` can't be `async`
   *    itself: `useEffect` expects its callback to return either nothing
   *    or a cleanup function (step 4), and an `async function` always
   *    returns a `Promise`. So either write a plain `.then()/.catch()`
   *    chain, or declare an `async` helper inside the effect and call it:
   *
   *        useEffect(() => {
   *          async function load() {
   *            // fetch / await / setData / setError / setLoading here
   *          }
   *          load()
   *        }, [])
   *
   * 3. The dependency array — the `[]` as the second argument to
   *    `useEffect`. React re-runs the effect whenever a value in that
   *    array is different from the previous render (compared with
   *    `Object.is`, roughly `===`). An empty array has nothing that can
   *    ever differ, so the effect runs exactly once, after the first
   *    render — the closest analogue to Angular's `ngOnInit`. Omitting
   *    the array entirely (no second argument at all) instead reruns the
   *    effect after every single render, which you don't want here.
   *
   * 4. Cleanup — the important part, and the one bugs actually hide in.
   *    If the component unmounts (or this effect re-runs) before the
   *    fetch resolves, and you then call `setData`/`setError`/`setLoading`
   *    anyway, you're updating state that nothing is listening to anymore.
   *    You'll hit this in dev even without navigating anywhere: Vite's
   *    React template renders in `<StrictMode>`, which deliberately
   *    mounts, unmounts, and remounts every component once on the first
   *    render (dev only) specifically to surface missing-cleanup bugs
   *    like this one.
   *
   *    Two ways to guard against it:
   *      a. a local `let cancelled = false` inside the effect, flipped to
   *         `true` by the cleanup function; check it before each setState
   *         call ("if cancelled, bail out").
   *      b. an `AbortController`: create it in the effect, pass
   *         `controller.signal` to `fetch`, and call `controller.abort()`
   *         in the cleanup. This one is generally preferred — (a) only
   *         stops you from *acting* on the response, the request still
   *         completes in the background; (b) actually cancels the
   *         in-flight request. The tradeoff: an aborted fetch rejects its
   *         promise with an `AbortError`, so your `catch` needs to check
   *         for that and skip calling `setError` for it — it's not a real
   *         failure, it's you canceling on purpose.
   *
   *    Either way, `useEffect`'s setup function returns the cleanup:
   *
   *        useEffect(() => {
   *          const controller = new AbortController()
   *          // ...fetch(url, { signal: controller.signal })...
   *          return () => controller.abort()
   *        }, [])
   *
   *    TODO: write the effect (steps 2-4) here.
   */
  useEffect(() => {
    const controller = new AbortController;
    async function loadData() {
      setError(null);
      try {
        const res = await fetch(APPLICATIONS_URL, { signal: controller.signal })
        if (!res.ok) {
          throw new Error(`Failed to load applications: ${res.status}`)
        }
        const json: JobApplication[] = await res.json()

        setData(json)
      } catch (err) {
        // `err` is typed `unknown` here (not `any`) — strict TS won't let
        // you assume a caught value is an Error, since JS lets you throw
        // literally anything. Narrow it before handing it to setError,
        // which expects a real `Error`.
        const myError = err instanceof Error ? err : new Error(String(err))
        if(myError.name === "AbortError") return;
        setError(myError);
      } finally {
        // runs whether the try succeeded or the catch fired — the one
        // spot you don't have to duplicate `setLoading(false)`.
        // An aborted request isn't finished: in StrictMode a second fetch is
        // already running, so "loading" has to stay true until that one ends.
        if (!controller.signal.aborted) setLoading(false)
      }
    }

    loadData()
    return () => {
      controller.abort();
    }
  }, [])

  // 5. Return the real state — shorthand property syntax below means
  //    `{ loading, error }` is `{ loading: loading, error: error }`, and
  //    `data` is renamed to the public `data` key on the way out.
  return { data, loading, error }
}
