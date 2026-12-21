import ExcelJS from 'exceljs'
import { DOMAINS, domainLabel } from './domains.js'
import { asUrl, describeObject, describeSubmission, loadStudentData } from './studentData.js'

const BLANK = '-' // shown for missing / optional values
const HEADER_FILL = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFC90531' } }
const LINK_FONT = { color: { argb: 'FF0563C1' }, underline: true }

// Timestamps as readable IST text, e.g. "2026-09-16 20:25:07".
const IST_MS = 5.5 * 60 * 60 * 1000
const fmtDate = (iso) => new Date(new Date(iso).getTime() + IST_MS).toISOString().slice(0, 19).replace('T', ' ')

// Turn one described field into a flat list of [header, {type, value}] pairs.
// Lists of objects (e.g. projects) expand into "Projects 1 - Link" style columns.
function flatten(field, prefix = '') {
  const header = prefix ? `${prefix} - ${field.label}` : field.label
  if (field.type === 'items') {
    return field.value.flatMap((fields, i) =>
      fields.flatMap((f) => flatten(f, `${field.label} ${i + 1}`)),
    )
  }
  return [[header, field]]
}

function cellValue(field) {
  if (!field || field.value === '' || field.value === undefined) return { value: BLANK }
  switch (field.type) {
    case 'bool': return { value: field.value ? 'Yes' : 'No' }
    case 'date': return { value: fmtDate(field.value) }
    case 'list': return { value: field.value.length ? field.value.join(', ') : BLANK }
    case 'url': return { value: { text: field.value, hyperlink: asUrl(field.value) }, link: true }
    default: return { value: String(field.value) }
  }
}

function setCell(cell, field) {
  const { value, link } = cellValue(field)
  cell.value = value
  if (link) cell.font = LINK_FONT
  cell.alignment = { vertical: 'top', wrapText: true }
}

function styleSheet(ws) {
  const header = ws.getRow(1)
  header.font = { bold: true, color: { argb: 'FFFFFFFF' } }
  header.fill = HEADER_FILL
  header.alignment = { vertical: 'middle', wrapText: true }
  header.height = 30
  ws.views = [{ state: 'frozen', xSplit: 0, ySplit: 1 }]
  ws.columns.forEach((col) => {
    let max = String(col.header || '').length
    col.eachCell({ includeEmpty: false }, (c) => {
      const v = c.value && typeof c.value === 'object' && c.value.text ? c.value.text : c.value
      max = Math.max(max, String(v ?? '').split('\n')[0].length)
    })
    col.width = Math.min(Math.max(max + 2, 12), 50)
  })
  if (ws.columnCount) ws.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: ws.columnCount } }
}

export async function buildWorkbook() {
  const data = await loadStudentData()
  const { students, tasks, taskById, appBy, resultBy, subsBy } = data

  // ---------- Sheet 1: Students (one row per student, no duplicates) ----------
  const userLabels = { _id: 'Student ID', createdAt: 'Registered At', updatedAt: 'Profile Last Updated', role: 'Account Role' }
  const rows = students.map((s) => {
    const id = String(s._id)
    const profile = new Map() // header -> field (keeps first-seen order)
    const put = (fields) => fields.flatMap((f) => flatten(f)).forEach(([h, f]) => profile.set(h, f))

    put(describeObject(s, {
      order: ['name', 'email', 'personalEmail', 'phone', 'whatsapp', 'instagram', 'year', 'semester', 'branch', 'cgpa', 'cgpaIsSem1', 'interests', '_id', 'role', 'createdAt', 'updatedAt'],
      labels: { name: 'Full Name', email: 'VIT Email', personalEmail: 'Personal Email', phone: 'Phone Number', whatsapp: 'WhatsApp Number', instagram: 'Instagram', year: 'Year', semester: 'Semester', branch: 'Branch', cgpa: 'CGPA', cgpaIsSem1: 'CGPA Is Sem 1 GPA', interests: 'Interested Domains', ...userLabels },
    }))
    const app = appBy.get(id)
    if (app) {
      put(describeObject(app, {
        order: ['coreDomain', 'testDomains', 'class10', 'class12', 'skills', 'projects', 'status', 'createdAt', 'updatedAt'],
        labels: { coreDomain: 'Selected (Core) Domain', testDomains: 'Test Domains Attempted', class10: 'Class 10 Marks', class12: 'Class 12 Marks', skills: 'Skills', projects: 'Project', status: 'Application Status', createdAt: 'Application Submitted At', updatedAt: 'Application Last Updated' },
        skip: ['_id', 'student'],
      }))
    } else {
      profile.set('Application Status', { type: 'text', value: 'Not applied' })
    }
    const result = resultBy.get(id)
    if (result) {
      put(describeObject(result, {
        order: ['outcome', 'domain', 'remarks', 'published', 'publishedAt'],
        labels: { outcome: 'Result Outcome', domain: 'Result Domain', remarks: 'Result Remarks', published: 'Result Published', publishedAt: 'Result Published At' },
        skip: ['_id', 'student', 'createdAt', 'updatedAt'],
      }))
    }

    // Domain-wise submissions: one column group per (domain, task).
    const subs = subsBy.get(id) || []
    const usedBases = new Map()
    subs.forEach((sub) => {
      const d = describeSubmission(sub, taskById)
      const rawBase = `${d.domainLabel} | ${d.task.title}`
      const n = (usedBases.get(rawBase) || 0) + 1
      usedBases.set(rawBase, n)
      const base = n === 1 ? rawBase : `${rawBase} (#${n})`
      d.fields.forEach((f) => profile.set(`${base} | ${f.label}`, f))
    })
    profile.set('Total Submissions', { type: 'text', value: String(subs.length) })
    return profile
  })

  // Dynamic columns = union of every header seen, in first-seen order. The
  // project and domain-task columns are grouped after the fixed ones.
  const headers = []
  const seen = new Set()
  rows.forEach((r) => r.forEach((_, h) => { if (!seen.has(h)) { seen.add(h); headers.push(h) } }))
  const isTaskCol = (h) => h.includes(' | ')
  const ordered = [...headers.filter((h) => !isTaskCol(h) && h !== 'Total Submissions'), 'Total Submissions', ...headers.filter(isTaskCol).sort((a, b) => {
    const ia = DOMAINS.findIndex((d) => d.label === a.split(' | ')[0]); const ib = DOMAINS.findIndex((d) => d.label === b.split(' | ')[0])
    return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib)
  })]

  const wb = new ExcelJS.Workbook()
  wb.creator = 'Innovators Quest Recruitment Portal'
  wb.created = new Date()

  const ws = wb.addWorksheet('Students')
  ws.columns = ordered.map((h) => ({ header: h, key: h }))
  rows.forEach((r) => {
    const row = ws.addRow({})
    ordered.forEach((h, i) => setCell(row.getCell(i + 1), r.get(h) || { type: 'text', value: '' }))
  })
  styleSheet(ws)

  // ---------- Sheet 2: Submissions (one row per submission, sorted by domain) ----------
  const studentById = new Map(students.map((s) => [String(s._id), s]))
  const allSubs = [...subsBy.values()].flat().sort((a, b) =>
    String(a.domain).localeCompare(String(b.domain)) || new Date(a.createdAt) - new Date(b.createdAt))
  const ss = wb.addWorksheet('Submissions')
  const subHeaders = ['Domain', 'Task / Question', 'Task Description', 'Full Name', 'VIT Email', 'Phone Number']
  const subFieldLabels = []
  const subRows = allSubs.map((sub) => {
    const d = describeSubmission(sub, taskById)
    const st = studentById.get(String(sub.student))
    d.fields.forEach((f) => { if (!subFieldLabels.includes(f.label)) subFieldLabels.push(f.label) })
    return { d, st }
  })
  ss.columns = [...subHeaders, ...subFieldLabels].map((h) => ({ header: h, key: h }))
  subRows.forEach(({ d, st }) => {
    const row = ss.addRow({})
    const fields = new Map(d.fields.map((f) => [f.label, f]))
    const lead = [d.domainLabel, d.task.title, d.task.description, st?.name, st?.email, st?.phone]
    lead.forEach((v, i) => setCell(row.getCell(i + 1), { type: 'text', value: v || '' }))
    subFieldLabels.forEach((l, i) => setCell(row.getCell(subHeaders.length + i + 1), fields.get(l)))
  })
  styleSheet(ss)

  // ---------- Sheet 3: Tasks & Questions ----------
  const ts = wb.addWorksheet('Tasks & Questions')
  ts.columns = ['Domain', 'Task / Question', 'Description', 'Deadline', 'Published', 'Submissions'].map((h) => ({ header: h, key: h }))
  const countByTask = new Map()
  allSubs.forEach((s) => countByTask.set(String(s.task), (countByTask.get(String(s.task)) || 0) + 1))
  ;[...tasks].sort((a, b) => String(a.domain).localeCompare(String(b.domain))).forEach((t) => {
    const row = ts.addRow({})
    setCell(row.getCell(1), { type: 'text', value: domainLabel(t.domain) })
    setCell(row.getCell(2), { type: 'text', value: t.title })
    setCell(row.getCell(3), { type: 'longtext', value: t.description || '' })
    setCell(row.getCell(4), { type: 'date', value: t.deadline ? new Date(t.deadline).toISOString() : '' })
    setCell(row.getCell(5), { type: 'bool', value: !!t.published })
    setCell(row.getCell(6), { type: 'text', value: String(countByTask.get(String(t._id)) || 0) })
  })
  styleSheet(ts)

  // ---------- Sheet 4: All Links (every URL found anywhere in a student's data) ----------
  const ls = wb.addWorksheet('All Links')
  ls.columns = ['Full Name', 'VIT Email', 'Where Submitted', 'Link'].map((h) => ({ header: h, key: h }))
  rows.forEach((r, i) => {
    const st = students[i]
    r.forEach((f, header) => {
      if (f.type === 'url') {
        const row = ls.addRow({})
        setCell(row.getCell(1), { type: 'text', value: st.name })
        setCell(row.getCell(2), { type: 'text', value: st.email })
        setCell(row.getCell(3), { type: 'text', value: header })
        setCell(row.getCell(4), f)
      }
    })
  })
  if (ls.rowCount === 1) ls.addRow(['No links submitted yet'])
  styleSheet(ls)

  return wb.xlsx.writeBuffer()
}
