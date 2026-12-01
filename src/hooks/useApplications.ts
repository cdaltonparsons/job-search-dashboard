import { useOutletContext } from 'react-router'
import type { JobApplication } from '../types'

/**
 * What Layout shares with every page rendered inside its <Outlet>.
 *
 * Layout loads the data once and owns the list of applications added through
 * the form, so every route sees the same list. If each page called
 * useJobApplications itself, each would fetch separately, and an application
 * added on /applications/new would vanish on the way back to /.
 */
export interface ApplicationsContext {
  /** Applications added this session first, then the loaded ones. */
  applications: JobApplication[]
  addApplication: (application: JobApplication) => void
}

/**
 * Reads the ApplicationsContext from the nearest parent route's <Outlet>.
 *
 * `useOutletContext` can't check its type at runtime, so this wrapper is the
 * one place that states it. Pages call `useApplications()` and get a typed
 * result.
 *
 * Angular note: this works like a service provided at a parent route. The
 * children receive what the parent provides, without a DI container.
 */
export function useApplications(): ApplicationsContext {
  return useOutletContext<ApplicationsContext>()
}
