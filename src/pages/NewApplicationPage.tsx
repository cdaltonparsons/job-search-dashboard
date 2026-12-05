import { useNavigate } from 'react-router'
import { JobForm } from '../components/JobForm'
import { PageHeading } from '../components/PageHeading'
import { useApplications } from '../hooks/useApplications'
import type { JobApplication } from '../types'

/**
 * The form view at "/applications/new".
 *
 * JobForm didn't need to change for routing. It still validates and hands a
 * finished application to `onSubmit`. This page decides what happens next:
 * save it, then go to its detail page.
 */
export function NewApplicationPage() {
  const { addApplication } = useApplications()
  const navigate = useNavigate()

  function handleSubmit(application: JobApplication) {
    addApplication(application)
    // Both updates happen in the same event handler, so React applies them in
    // one render. The detail page's first render already includes the new
    // application.
    navigate(`/applications/${application.id}`)
  }

  return (
    <>
      <PageHeading>Log an application</PageHeading>
      <JobForm onSubmit={handleSubmit} />
    </>
  )
}
