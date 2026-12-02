// Converts the private tracker CSV into the JSON shape the app loads.
//
//   npm run data:private                                     # data/job_applications.csv
//   npm run data:private -- data/job_applications_gmail.csv  # any other CSV
//
// Input:  a CSV in data/                       (gitignored, real data)
// Output: public/private/job_applications.json (gitignored, real data)
//
// Both paths are private. The public demo data lives in
// public/job_applications.json and is edited by hand.

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const inputPath = resolve(root, process.argv[2] ?? 'data/job_applications.csv')
const outputPath = resolve(root, 'public/private/job_applications.json')

/**
 * Splits CSV text into rows of fields. Handles quoted fields that contain
 * commas, newlines, or doubled quotes ("" stands for one ").
 */
function parseCsv(text) {
  const rows = []
  let row = []
  let field = ''
  let inQuotes = false

  for (let i = 0; i < text.length; i++) {
    const char = text[i]
    if (inQuotes) {
      if (char === '"' && text[i + 1] === '"') {
        field += '"'
        i++
      } else if (char === '"') {
        inQuotes = false
      } else {
        field += char
      }
    } else if (char === '"') {
      inQuotes = true
    } else if (char === ',') {
      row.push(field)
      field = ''
    } else if (char === '\n' || char === '\r') {
      if (char === '\r' && text[i + 1] === '\n') i++
      row.push(field)
      rows.push(row)
      row = []
      field = ''
    } else {
      field += char
    }
  }
  if (field !== '' || row.length > 0) {
    row.push(field)
    rows.push(row)
  }
  return rows
}

function slugify(value) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

const [header, ...records] = parseCsv(readFileSync(inputPath, 'utf8'))
const column = (name) => {
  const index = header.indexOf(name)
  if (index === -1) throw new Error(`CSV is missing the "${name}" column`)
  return index
}
const columns = {
  company: column('company'),
  role: column('role'),
  dateApplied: column('date_applied'),
  source: column('source'),
  status: column('status'),
  lastUpdate: column('last_update'),
  notes: column('notes'),
}

const usedIds = new Set()
const applications = records
  // Skip blank rows such as ",,,,,,".
  .filter((record) => record.some((value) => value.trim() !== ''))
  .map((record) => {
    const get = (key) => (record[columns[key]] ?? '').trim()

    // Same id style as the demo data: company + role (+ a number if repeated).
    const baseId = slugify(`${get('company')} ${get('role')}`) || 'application'
    let id = baseId
    for (let n = 2; usedIds.has(id); n++) id = `${baseId}-${n}`
    usedIds.add(id)

    return {
      id,
      company: get('company'),
      role: get('role'),
      dateApplied: get('dateApplied'),
      source: get('source'),
      status: get('status'),
      lastUpdate: get('lastUpdate'),
      notes: get('notes'),
    }
  })

mkdirSync(dirname(outputPath), { recursive: true })
writeFileSync(outputPath, JSON.stringify(applications, null, 2) + '\n')
console.log(`Wrote ${applications.length} applications to ${outputPath}`)
