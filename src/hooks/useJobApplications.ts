import type { JobApplication } from '../types'
import { parseApplications } from '../utils/parseApplications'
import { useFetch, type FetchState } from './useFetch'

/**
 * Public demo data by default. `npm run dev` can point this at private data
 * through VITE_APPLICATIONS_URL in .env.development.local (see README.md).
 * Vite swaps `import.meta.env.*` for literal values at build time, and
 * production builds never read that file, so they always ship the demo URL.
 */
const APPLICATIONS_URL = import.meta.env.VITE_APPLICATIONS_URL ?? '/job_applications.json'

/**
 * Loads and validates the job applications.
 *
 * Phase 6: this used to hold its own fetch/abort/loading logic. That now lives
 * in the generic useFetch, so this hook is just "which URL, and how to parse
 * it". The fetching pattern (abort on cleanup, check res.ok, treat a caught
 * value as unknown) is the one you wrote in Phase 2, moved and generalized.
 */
export function useJobApplications(): FetchState<JobApplication[]> {
  return useFetch(APPLICATIONS_URL, parseApplications)
}
