import { useId, useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import { APPLICATION_STATUSES, STATUS_LABELS, isApplicationStatus } from '../status'
import type { EditableFields, JobApplication } from '../types'

interface EditApplicationFormProps {
  application: JobApplication
  onSave: (changes: Partial<EditableFields>) => void
}

/**
 * Edit an application's status and notes from its detail page.
 *
 * Phase 6 utility types in action:
 * - EditableFields is `Pick<JobApplication, 'status' | 'notes'>`, the subset
 *   this form is allowed to touch.
 * - `onSave` takes `Partial<EditableFields>`: only the fields that actually
 *   changed are sent, and saving does nothing when nothing did.
 *
 * The detail page renders this with `key={application.id}`, so moving to a
 * different application starts a fresh form instead of keeping stale values.
 */
export function EditApplicationForm({ application, onSave }: EditApplicationFormProps) {
  const [values, setValues] = useState<EditableFields>({
    status: application.status,
    notes: application.notes,
  })
  const [saved, setSaved] = useState(false)
  const formId = useId()

  const changes: Partial<EditableFields> = {}
  if (values.status !== application.status) changes.status = values.status
  if (values.notes.trim() !== application.notes) changes.notes = values.notes.trim()
  const hasChanges = Object.keys(changes).length > 0

  function handleStatusChange(event: ChangeEvent<HTMLSelectElement>) {
    const { value } = event.target
    if (isApplicationStatus(value)) {
      setValues((previous) => ({ ...previous, status: value }))
      setSaved(false)
    }
  }

  function handleNotesChange(event: ChangeEvent<HTMLTextAreaElement>) {
    const { value } = event.target
    setValues((previous) => ({ ...previous, notes: value }))
    setSaved(false)
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!hasChanges) return
    onSave(changes)
    setSaved(true)
  }

  return (
    <form className="job-form edit-form" onSubmit={handleSubmit}>
      <h2 className="field-wide">Update this application</h2>
      <div className="field">
        <label htmlFor={`${formId}-status`}>Status</label>
        <select id={`${formId}-status`} value={values.status} onChange={handleStatusChange}>
          {APPLICATION_STATUSES.map((status) => (
            <option key={status} value={status}>
              {STATUS_LABELS[status]}
            </option>
          ))}
        </select>
      </div>
      <div className="field field-wide">
        <label htmlFor={`${formId}-notes`}>Notes</label>
        <textarea
          id={`${formId}-notes`}
          rows={3}
          value={values.notes}
          onChange={handleNotesChange}
        />
      </div>
      <div className="form-actions">
        {/*
          Phase 7: aria-disabled, not disabled. A disabled button is removed
          from the Tab order, so keyboard and screen reader users can't find it
          or learn why it's off. aria-disabled keeps it focusable and announced
          as "dimmed"/"unavailable", and handleSubmit ignores it.
        */}
        <button type="submit" aria-disabled={!hasChanges}>
          Save changes
        </button>
        {/* Always mounted so screen readers notice when the text appears. */}
        <p role="status" className="save-status">
          {saved ? 'Changes saved.' : ''}
        </p>
      </div>
    </form>
  )
}
