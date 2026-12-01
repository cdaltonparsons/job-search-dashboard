import { useState } from 'react'
import { ApplicationControls } from './components/ApplicationControls'
import { JobForm } from './components/JobForm'
import { JobList } from './components/JobList'
import { useJobApplications } from './hooks/useJobApplications'
import './App.css'
import type { JobApplication } from './types'

function App() {
  const { data, loading, error } = useJobApplications()

  const [statusFilter, setStatusFilter] = useState('all')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc')
  const [addedApplications, setAddedApplications] = useState<JobApplication[]>([])

  // Everything below is derived during render rather than stored in state, so
  // it can't fall out of sync with `data`, `addedApplications` or the controls.
  const allApplications = [...addedApplications, ...data]
  const statuses = [...new Set(allApplications.map((app) => app.status))].sort()

  const visibleApplications = allApplications
    .filter((app) => statusFilter === 'all' || app.status === statusFilter)
    // `.sort` mutates its array. That's safe here because `.filter` returned a new one.
    .sort((a, b) => {
      if (a.dateApplied < b.dateApplied) return sortOrder === 'asc' ? -1 : 1
      if (a.dateApplied > b.dateApplied) return sortOrder === 'asc' ? 1 : -1
      return 0
    })

  function handleAddApplication(application: JobApplication) {
    setAddedApplications((previous) => [application, ...previous])
    // Otherwise a new entry could be hidden by the active filter and look lost.
    setStatusFilter('all')
  }

  if (error) {
    return <p>Uh oh! Something went wrong</p>
  } else if (loading) {
    return <p>Loading applications...</p>
  } else {
    return (
      <main className="app">
        <h1>Job Application Dashboard</h1>
        <details className="job-form-panel">
          <summary>Log an application</summary>
          <JobForm onSubmit={handleAddApplication} />
        </details>
        <ApplicationControls
          statuses={statuses}
          statusFilter={statusFilter}
          onStatusFilterChange={setStatusFilter}
          sortOrder={sortOrder}
          onSortOrderChange={setSortOrder}
        />
        <JobList applications={visibleApplications} />
      </main>
    )
  }
}

export default App
