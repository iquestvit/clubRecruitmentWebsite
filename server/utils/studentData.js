// Shared by the admin "full details" API and the Excel export, so both always
// show the same data. Fields are described DYNAMICALLY from whatever is stored
// in MongoDB: a new schema field appears automatically in both places.
import User from '../models/User.js'
import RecruitmentApplication from '../models/RecruitmentApplication.js'
import RecruitmentTask from '../models/RecruitmentTask.js'
import Submission from '../models/Submission.js'
import Result from '../models/Result.js'
import { DOMAINS, domainLabel } from './domains.js'

// Never leaves the server, in any response or export.
<<<<<<< HEAD
const SECRET_KEYS = new Set(['password', 'securityQuestions', 'answerHash', 'answerEnc', 'answer', '__v'])
=======
const SECRET_KEYS = new Set(['password', 'securityQuestions', 'answerHash', 'answer', '__v'])
>>>>>>> 04e7ab0933fae41fac135cf3ed94c589352582d2

// Keys whose values are domain keys (shown as "Electrical & Electronics").
const DOMAIN_VALUE_KEYS = new Set(['interests', 'coreDomain', 'testDomains', 'domain'])

const LABELS = {
  _id: 'Student ID', name: 'Full Name', email: 'VIT Email', personalEmail: 'Personal Email',
  phone: 'Phone Number', whatsapp: 'WhatsApp Number', instagram: 'Instagram',
  year: 'Year', semester: 'Semester', branch: 'Branch', cgpa: 'CGPA',
  cgpaIsSem1: 'CGPA Is Sem 1 GPA', interests: 'Interested Domains', role: 'Account Role',
  createdAt: 'Registered At', updatedAt: 'Profile Last Updated',
}
const APP_LABELS = {
  class10: 'Class 10 Marks', class12: 'Class 12 Marks', skills: 'Skills',
  projects: 'Projects', coreDomain: 'Selected (Core) Domain', testDomains: 'Test Domains Attempted',
  status: 'Application Status', createdAt: 'Application Submitted At', updatedAt: 'Application Last Updated',
}
const RESULT_LABELS = {
  outcome: 'Result Outcome', domain: 'Result Domain', remarks: 'Result Remarks',
  published: 'Result Published', publishedAt: 'Result Published At',
}

const USER_ORDER = ['name', 'email', 'personalEmail', 'phone', 'whatsapp', 'instagram', 'year', 'semester', 'branch', 'cgpa', 'cgpaIsSem1', 'interests']
const APP_ORDER = ['coreDomain', 'testDomains', 'class10', 'class12', 'skills', 'projects']
const USER_EXTRA_AS_ADDITIONAL = ['_id', 'role', 'createdAt', 'updatedAt']
const APP_META = ['status', 'createdAt', 'updatedAt']
const RESULT_ORDER = ['outcome', 'domain', 'remarks', 'published', 'publishedAt']

const humanize = (k) =>
  k.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/[_-]+/g, ' ').replace(/^./, (c) => c.toUpperCase())

const URL_RE = /^(https?:\/\/|www\.)\S+$/i
export function asUrl(v) {
  if (typeof v !== 'string') return null
  const s = v.trim()
  if (!URL_RE.test(s)) return null
  return /^https?:\/\//i.test(s) ? s : `https://${s}`
}

const isObjectId = (v) => v && typeof v === 'object' && v._bsontype === 'ObjectId'

// Turn one stored value into { type, value } for display / export.
function describeValue(key, v) {
  if (v === undefined || v === null || v === '') return { type: 'text', value: '' }
  if (isObjectId(v)) return { type: 'text', value: String(v) }
  if (v instanceof Date) return { type: 'date', value: v.toISOString() }
  if (typeof v === 'boolean') return { type: 'bool', value: v }
  if (typeof v === 'number') return { type: 'text', value: String(v) }
  if (Array.isArray(v)) {
    if (v.length && v.every((x) => x && typeof x === 'object' && !isObjectId(x) && !(x instanceof Date))) {
      return { type: 'items', value: v.map((item) => describeObject(item, { skip: ['_id'] })) }
    }
    const list = v.map((x) => (DOMAIN_VALUE_KEYS.has(key) ? domainLabel(x) : String(x)))
    return { type: 'list', value: list }
  }
  if (typeof v === 'object') return { type: 'items', value: [describeObject(v, { skip: ['_id'] })] }
  const s = String(v)
  if (DOMAIN_VALUE_KEYS.has(key)) return { type: 'text', value: domainLabel(s) }
  if (asUrl(s)) return { type: 'url', value: s.trim() }
  return { type: s.length > 80 || s.includes('\n') ? 'longtext' : 'text', value: s }
}

// Describe every key of a stored document. `order` keys come first (always
// shown, even if empty); every other stored key follows automatically.
export function describeObject(obj = {}, { order = [], labels = {}, skip = [], only = null } = {}) {
  const skipSet = new Set([...skip, ...SECRET_KEYS])
  const keys = [...order, ...Object.keys(obj).filter((k) => !order.includes(k))]
    .filter((k) => !skipSet.has(k) && (!only || only.includes(k)))
  return keys.map((key) => ({ key, label: labels[key] || humanize(key), ...describeValue(key, obj[key]) }))
}

// ---------- loading ----------
export async function loadStudentData({ studentId } = {}) {
  const userFilter = studentId ? { _id: studentId, role: 'student' } : { role: 'student' }
  const students = await User.find(userFilter).sort({ createdAt: 1 }).lean() // password/securityQuestions are select:false
  const ids = students.map((s) => s._id)
  const [applications, submissions, results, tasks] = await Promise.all([
    RecruitmentApplication.find({ student: { $in: ids } }).lean(),
    Submission.find({ student: { $in: ids } }).sort({ createdAt: 1 }).lean(),
    Result.find({ student: { $in: ids } }).lean(),
    RecruitmentTask.find().lean(),
  ])
  const taskById = new Map(tasks.map((t) => [String(t._id), t]))
  const appBy = new Map(applications.map((a) => [String(a.student), a]))
  const resultBy = new Map(results.map((r) => [String(r.student), r]))
  const subsBy = new Map()
  for (const s of submissions) {
    const k = String(s.student)
    if (!subsBy.has(k)) subsBy.set(k, [])
    subsBy.get(k).push(s)
  }
  return { students, tasks, taskById, appBy, resultBy, subsBy }
}

export function describeSubmission(sub, taskById) {
  const task = taskById.get(String(sub.task))
  return {
    id: String(sub._id),
    domain: sub.domain,
    domainLabel: domainLabel(sub.domain),
    task: task ? { title: task.title, description: task.description || '', deadline: task.deadline || null } : { title: '(deleted task)', description: '', deadline: null },
    fields: describeObject(sub, {
      order: ['link', 'note', 'score', 'feedback', 'status', 'createdAt', 'updatedAt'],
      labels: { link: 'Submission Link', note: 'Answer / Explanation', score: 'Score', feedback: 'Feedback', status: 'Review Status', createdAt: 'Submitted At', updatedAt: 'Last Updated' },
      skip: ['_id', 'student', 'task', 'domain'],
    }),
  }
}

// Everything the admin "View full details" panel shows for one student.
export function buildFullProfile(user, { appBy, resultBy, subsBy, taskById }, securityQuestions = []) {
  const id = String(user._id)
  const app = appBy.get(id)
  const result = resultBy.get(id)
  const subs = (subsBy.get(id) || []).map((s) => describeSubmission(s, taskById))
  const groups = {}
  for (const s of subs) (groups[s.domain] ||= []).push(s)
  const domainOrder = [...DOMAINS.map((d) => d.key), ...Object.keys(groups).filter((k) => !DOMAINS.some((d) => d.key === k))]

  return {
    id,
    name: user.name,
    personal: describeObject(user, { order: USER_ORDER, labels: LABELS, skip: USER_EXTRA_AS_ADDITIONAL }),
<<<<<<< HEAD
    // Admin-only view: question + decrypted answer (null if not stored).
    securityQuestions: securityQuestions.map((q) => ({ question: q.question, answer: q.answer ?? null })),
=======
    // Only the question text is shown. Answers are stored as one-way hashes.
    securityQuestions: securityQuestions.map((q) => q.question),
>>>>>>> 04e7ab0933fae41fac135cf3ed94c589352582d2
    recruitment: {
      applied: !!app,
      application: app
        ? describeObject(app, { order: APP_ORDER, labels: APP_LABELS, skip: ['_id', 'student', ...APP_META] })
        : [],
      submissionsByDomain: domainOrder.filter((k) => groups[k]).map((k) => ({ domain: k, label: domainLabel(k), submissions: groups[k] })),
    },
    additional: [
      ...describeObject(user, { labels: LABELS, only: USER_EXTRA_AS_ADDITIONAL, order: ['createdAt', 'updatedAt', 'role', '_id'] }),
      ...(app ? describeObject(app, { labels: APP_LABELS, only: APP_META, order: ['status', 'createdAt', 'updatedAt'] }) : [{ key: 'status', label: 'Application Status', type: 'text', value: 'Not applied' }]),
      ...(result ? describeObject(result, { labels: RESULT_LABELS, order: RESULT_ORDER, skip: ['_id', 'student', 'createdAt', 'updatedAt'] }) : []),
    ],
  }
}
