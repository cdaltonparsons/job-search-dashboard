import { useState, type ReactNode } from 'react'
import { Link, NavLink, Outlet } from 'react-router'
import type { ApplicationsContext } from '../hooks/useApplications'
import { useJobApplications } from '../hooks/useJobApplications'
import { STATUS_LABELS } from '../status'
import type { EditableFields, JobApplication } from '../types'
import { assertNever } from '../utils/assertNever'
import { getLocalToday } from '../utils/dates'
import { RouteFocus } from './RouteFocus'

/** An edit saved on the detail page, plus the bookkeeping fields it touches. */
type SavedEdit = Partial<EditableFields & Pick<JobApplication, 'statusDetail' | 'lastUpdate'>>

/**
 * The shell around every page: site name, nav, and an <Outlet> where the
 * matched child route renders.
 *
 * Layout stays mounted while you move between its child routes, so its state
 * (the fetched data, added applications, and edits) survives navigation.
 * That's why the data lives here and not in a page.
 */
export function Layout() {
  const request = useJobApplications()
  const [addedApplications, setAddedApplications] = useState<JobApplication[]>([])
  // Edits are kept beside the loaded data, keyed by id, and applied on top.
  const [edits, setEdits] = useState<Record<string, SavedEdit>>({})

  // Phase 5 note: these are rebuilt on each Layout render without useMemo, on
  // purpose. Layout only re-renders when the data loads or the user adds or
  // edits an application, and then the array really has changed. Navigation
  // does NOT re-render Layout: its route element never changes and it reads no
  // router state, so React skips it (measured with a render counter).
  const loaded = request.status === 'success' ? request.data : []
  const context: ApplicationsContext = {
    applications: [...addedApplications, ...loaded].map((app) =>
      edits[app.id] ? { ...app, ...edits[app.id] } : app,
    ),
    addApplication: (application) => {
      setAddedApplications((previous) => [application, ...previous])
    },
    updateApplication: (id, changes) => {
      setEdits((previous) => ({
        ...previous,
        [id]: {
          ...previous[id],
          ...changes,
          // A new status replaces the tracker's old wording, which no longer applies.
          ...(changes.status && { statusDetail: STATUS_LABELS[changes.status] }),
          lastUpdate: getLocalToday(),
        },
      }))
    },
  }

  function renderContent(): ReactNode {
    // Each case sees `request` narrowed to one member of FetchState, so
    // `request.error` only compiles in the 'error' case.
    switch (request.status) {
      // role="status" and role="alert" are live regions: screen readers announce
      // their text when it appears, politely (status) or right away (alert).
      case 'loading':
        return <p role="status">Loading applications...</p>
      case 'error':
        return <p role="alert">Uh oh! Something went wrong: {request.error.message}</p>
      case 'success':
        return <Outlet context={context} />
      default:
        return assertNever(request)
    }
  }

  return (
    <div className="app">
      {/* First thing in the Tab order, hidden until focused. Keyboard users can
          jump past the header instead of tabbing through it on every page. */}
      <a href="#main" className="skip-link">
        Skip to main content
      </a>
      <RouteFocus />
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
      {/* tabIndex={-1} so the skip link can move focus here, not just scroll. */}
      <main id="main" tabIndex={-1}>
        {renderContent()}
      </main>
    </div>
  )
}
