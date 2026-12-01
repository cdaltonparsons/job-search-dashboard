import { useId, useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import type { JobApplication } from '../types'

export interface JobFormProps {
  onSubmit: (application: JobApplication) => void
}

/** The fields a person fills in. `id` and `lastUpdate` are set on submit. */
type FormValues = Omit<JobApplication, 'id' | 'lastUpdate'>
type FormErrors = Partial<Record<keyof FormValues, string>>

const STATUS_OPTIONS = [
  'Applied - awaiting response',
  'Phone screen scheduled',
  'Interviewing',
  'Offer received',
  'Rejected',
  'Withdrawn',
  'Closed - re-apply if interested',
]

const EMPTY_VALUES: FormValues = {
  company: '',
  role: '',
  dateApplied: '',
  source: '',
  status: STATUS_OPTIONS[0],
  notes: '',
}

/**
 * Today's date as YYYY-MM-DD in the user's timezone. `toISOString()` would use
 * UTC, which is already tomorrow during a US evening.
 */
function getLocalToday(): string {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${now.getFullYear()}-${month}-${day}`
}

function validate(values: FormValues): FormErrors {
  const errors: FormErrors = {}
  if (!values.company.trim()) errors.company = 'Enter a company.'
  if (!values.role.trim()) errors.role = 'Enter a role.'
  if (!values.source.trim()) errors.source = 'Enter where you applied.'
  // A date input's value is always '' or a real YYYY-MM-DD date, so these two
  // checks are enough. ISO date strings also sort correctly as plain text.
  if (!values.dateApplied) {
    errors.dateApplied = 'Enter a valid date.'
  } else if (values.dateApplied > getLocalToday()) {
    errors.dateApplied = 'The date applied can’t be in the future.'
  }
  return errors
}

/**
 * Form for logging a new job application.
 *
 * Unlike ApplicationControls, this component owns its state: half-typed values
 * matter to nobody else. Only a finished, valid application leaves through
 * `onSubmit`.
 */
export function JobForm({ onSubmit }: JobFormProps) {
  const [values, setValues] = useState<FormValues>(EMPTY_VALUES)
  const [errors, setErrors] = useState<FormErrors>({})
  // useId keeps label and error links unique if this form ever renders twice.
  const formId = useId()

  function handleChange(
    event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
  ) {
    const { name, value } = event.target
    setValues((previous) => ({ ...previous, [name]: value }))
    setErrors((previous) => ({ ...previous, [name]: undefined }))
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    // Without this, the browser does a real form submit and reloads the page.
    event.preventDefault()

    const nextErrors = validate(values)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    onSubmit({
      id: crypto.randomUUID(),
      company: values.company.trim(),
      role: values.role.trim(),
      dateApplied: values.dateApplied,
      source: values.source.trim(),
      status: values.status,
      lastUpdate: values.dateApplied,
      notes: values.notes.trim(),
    })
    setValues(EMPTY_VALUES)
  }

  /** The props every field shares, so each control stays controlled and labelled. */
  function fieldProps(name: keyof FormValues) {
    return {
      id: `${formId}-${name}`,
      name,
      value: values[name],
      onChange: handleChange,
      'aria-invalid': errors[name] ? true : undefined,
      'aria-describedby': errors[name] ? `${formId}-${name}-error` : undefined,
    }
  }

  function renderError(name: keyof FormValues) {
    if (!errors[name]) return null
    return (
      <p id={`${formId}-${name}-error`} className="field-error">
        {errors[name]}
      </p>
    )
  }

  return (
    // noValidate turns off the browser's popups so our inline errors show instead.
    <form className="job-form" onSubmit={handleSubmit} noValidate>
      <div className="field">
        <label htmlFor={`${formId}-company`}>Company</label>
        <input type="text" required {...fieldProps('company')} />
        {renderError('company')}
      </div>
      <div className="field">
        <label htmlFor={`${formId}-role`}>Role</label>
        <input type="text" required {...fieldProps('role')} />
        {renderError('role')}
      </div>
      <div className="field">
        <label htmlFor={`${formId}-dateApplied`}>Date applied</label>
        <input type="date" required max={getLocalToday()} {...fieldProps('dateApplied')} />
        {renderError('dateApplied')}
      </div>
      <div className="field">
        <label htmlFor={`${formId}-source`}>Source</label>
        <input type="text" required {...fieldProps('source')} />
        {renderError('source')}
      </div>
      <div className="field">
        <label htmlFor={`${formId}-status`}>Status</label>
        <select {...fieldProps('status')}>
          {STATUS_OPTIONS.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      </div>
      <div className="field field-wide">
        <label htmlFor={`${formId}-notes`}>Notes (optional)</label>
        <textarea rows={2} {...fieldProps('notes')} />
      </div>
      <button type="submit">Add application</button>
    </form>
  )
}
