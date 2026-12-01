import { JobList } from './components/JobList'
import { useJobApplications } from './hooks/useJobApplications'
import './App.css'

function App() {
  const { data, loading, error } = useJobApplications()

  if (error) {
    return <p>Uh oh! Something went wrong</p>
  } else if (loading) {
    return <p>Loading applications...</p>
  } else {
    return (
      <main className="app">
        <h1>Job Application Dashboard</h1>
        <JobList applications={data} />
      </main>
    )
  }
}

export default App
