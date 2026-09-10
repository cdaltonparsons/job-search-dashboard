import { JobList } from './components/JobList'
import { sampleApplications } from './data/sampleApplications'
import './App.css'

function App() {
  return (
    <main className="app">
      <h1>Job Application Dashboard</h1>
      {/* Phase 1: hard-coded data. Swap `[]` in here to exercise the empty state. */}
      <JobList applications={sampleApplications} />
    </main>
  )
}

export default App
