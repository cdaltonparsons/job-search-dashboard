import { useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router'
import type { ApplicationsContext } from '../hooks/useApplications'
import { useJobApplications } from '../hooks/useJobApplications'
import type { JobApplication } from '../types'

/**
 * The shell around every page: site name, nav, and an <Outlet> where the
 * matched child route renders.
 *
 * Layout stays mounted while you move between its child routes, so its state
 * (the fetched data and any added applications) survives navigation. That's
 * why the data lives here and not in a page.
 */
export function Layout() {
  const { data, loading, error } = useJobApplications()
  const [addedApplications, setAddedApplications] = useState<JobApplication[]>([])

  const context: ApplicationsContext = {
    applications: [...addedApplications, ...data],
    addApplication: (application) => {
      setAddedApplications((previous) => [application, ...previous])
    },
  }

  return (
    <div className="app">
      <header className="app-header">
        <Link to="/" className="app-name">
          Job Application Dashboard
        </Link>
        <nav aria-label="Main">
          <ul className="nav-links">
            <li>
              {/* `end` stops "/" from matching every URL that starts with "/". */}
              <NavLink to="/" end>
                Applications
              </NavLink>
            </li>
            <li>
              <NavLink to="/applications/new">Log an application</NavLink>
            </li>
          </ul>
        </nav>
      </header>
      <main>
        {error ? (
          <p>Uh oh! Something went wrong</p>
        ) : loading ? (
          <p>Loading applications...</p>
        ) : (
          <Outlet context={context} />
        )}
      </main>
    </div>
  )
}
