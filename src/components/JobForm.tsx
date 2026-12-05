import { useId, useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import { flushSync } from 'react-dom'
import { APPLICATION_STATUSES, STATUS_LABELS, isApplicationStatus } from '../status'
import type { JobApplication } from '../types'
import { getLocalToday } from '../utils/dates'

export interface JobFormProps {
  onSubmit: (application: JobApplication) => void
}

/**
 * The fields a person fills in. `Omit` derives it from JobApplication, minus
 * the fields set on submit, so a new field on JobApplication shows up here
 * automatically (and the compiler then asks for it in EMPTY_VALUES).
 */
type FormValues = Omit<JobApplication, 'id' | 'lastUpdate' | 'statusDetail'>
/** Every field except status, which is a <select> with its own handler. */
type TextField = Exclude<keyof FormValues, 'status'>
/** At most one message per field. `Partial` because valid fields have none. */
type FormErrors = Partial<Record<keyof FormValues, string>>

/** Fields that can have errors, in on-screen order, for "focus the first one". */
const VALIDATED_FIELDS: TextField[] = ['company', 'role', 'dateApplied', 'source']

const EMPTY_VALUES: FormValues = {
  company: '',
  role: '',
  dateApplied: '',
  source: '',
  status: 'applied',
  notes: '',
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

  /**
   * Phase 6: the generic ties `value`'s type to the field named. Calling
   * `updateField('status', 'banana')` is a compile error, because
   * FormValues['status'] is ApplicationStatus, not string. The Phase 3 version
   * read `event.target.name` (any string) and could write anything anywhere.
   */
  function updateField<K extends keyof FormValues>(name: K, value: FormValues[K]) {
    setValues((previous) => ({ ...previous, [name]: value }))
    setErrors((previous) => ({ ...previous, [name]: undefined }))
  }

  function handleStatusChange(event: ChangeEvent<HTMLSelectElement>) {
    const { value } = event.target
    if (isApplicationStatus(value)) updateField('status', value)
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    // Without this, the browser does a real form submit and reloads the page.
    event.preventDefault()

    const nextErrors = validate(values)
    const firstInvalid = VALIDATED_FIELDS.find((name) => nextErrors[name])
    if (firstInvalid) {
      // Phase 7: move focus to the first invalid field, so keyboard and screen
      // reader users land on the problem. A screen reader then reads its label
      // and, through aria-describedby, its error message.
      //
      // flushSync renders the error messages immediately. Without it React
      // would render them after this handler returns, and focus would arrive
      // before the message it's supposed to announce exists.
      flushSync(() => setErrors(nextErrors))
      document.getElementById(`${formId}-${firstInvalid}`)?.focus()
      return
    }
    setErrors({})

    onSubmit({
      id: crypto.randomUUID(),
      company: values.company.trim(),
      role: values.role.trim(),
      dateApplied: values.dateApplied,
      source: values.source.trim(),
      status: values.status,
      statusDetail: STATUS_LABELS[values.status],
      lastUpdate: values.dateApplied,
      notes: values.notes.trim(),
    })
    setValues(EMPTY_VALUES)
  }

  /** Shared props for text fields, so each stays controlled and labelled. */
  function fieldProps(name: TextField) {
    return {
      id: `${formId}-${name}`,
      name,
      value: values[name],
      onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
        updateField(name, event.target.value),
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
        <select
          id={`${formId}-status`}
          name="status"
          value={values.status}
          onChange={handleStatusChange}
        >
          {APPLICATION_STATUSES.map((status) => (
            <option key={status} value={status}>
              {STATUS_LABELS[status]}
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
