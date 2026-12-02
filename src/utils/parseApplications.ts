import { normalizeStatus } from '../status'
import type { JobApplication } from '../types'

/**
 * Turns the JSON from the server into JobApplication[], checking it on the way.
 *
 * `res.json()` is typed `Promise<any>`, and the old hook wrote
 * `const json: JobApplication[] = await res.json()`. That annotation is a
 * promise to the compiler that nothing checks: if the file has a typo'd field
 * or a number where a string belongs, the app breaks somewhere far away. Taking
 * `unknown` instead forces every field to be checked before it's used, so bad
 * data fails here, loudly, with a message that says where.
 */
export function parseApplications(json: unknown): JobApplication[] {
  if (!Array.isArray(json)) {
    throw new Error('Expected the applications file to contain an array')
  }
  return json.map((item: unknown, index) => parseApplication(item, index))
}

function parseApplication(item: unknown, index: number): JobApplication {
  if (!isRecord(item)) {
    throw new Error(`Application ${index} is not an object`)
  }
  const field = (key: string) => readString(item, key, index)
  const statusDetail = field('status')

  return {
    id: field('id'),
    company: field('company'),
    role: field('role'),
    dateApplied: field('dateApplied'),
    source: field('source'),
    status: normalizeStatus(statusDetail),
    statusDetail,
    lastUpdate: field('lastUpdate'),
    notes: field('notes'),
  }
}

/** Type guard: a plain object whose keys we can read. */
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function readString(record: Record<string, unknown>, key: string, index: number): string {
  const value = record[key]
  if (typeof value !== 'string') {
    throw new Error(`Application ${index} has no string "${key}" field`)
  }
  return value
}
