import { Router } from 'express'
<<<<<<< HEAD
=======
import * as XLSX from 'xlsx'
>>>>>>> b4579973fd31eedb4c204dd72677d5114a638118
import { protect, adminOnly } from '../middleware/auth.js'
import User from '../models/User.js'
import RecruitmentApplication from '../models/RecruitmentApplication.js'
import RecruitmentTask from '../models/RecruitmentTask.js'
import Submission from '../models/Submission.js'
import Result from '../models/Result.js'
import Notification from '../models/Notification.js'
import Message from '../models/Message.js'
import { publicUser } from '../controllers/authController.js'
import { DOMAIN_KEYS, isDomain, domainLabel } from '../utils/domains.js'
<<<<<<< HEAD
import { loadStudentData, buildFullProfile } from '../utils/studentData.js'
import { buildWorkbook } from '../utils/exportWorkbook.js'
=======
>>>>>>> b4579973fd31eedb4c204dd72677d5114a638118

const router = Router()
router.use(protect, adminOnly) // every admin route gated server-side

// --- Dashboard counts ---
router.get('/overview', async (req, res, next) => {
  try {
    const [students, applications, submissions, results] = await Promise.all([
      User.countDocuments({ role: 'student' }),
      RecruitmentApplication.countDocuments(),
      Submission.countDocuments(),
      Result.countDocuments({ published: true }),
    ])
    res.json({ stats: { students, applications, submissions, results } })
  } catch (err) { next(err) }
})

// ============ STUDENTS (CRUD + credentials) ============
router.get('/students', async (req, res, next) => {
  try {
    const { q = '', page = 1, limit = 50 } = req.query
    const filter = { role: 'student' }
    if (q) {
      filter.$or = [
        { name: { $regex: q, $options: 'i' } },
        { email: { $regex: q, $options: 'i' } },
        { branch: { $regex: q, $options: 'i' } },
      ]
    }
    const skip = (Number(page) - 1) * Number(limit)
    const [items, total] = await Promise.all([
      User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
      User.countDocuments(filter),
    ])
    res.json({ students: items.map(publicUser), total, page: Number(page), limit: Number(limit) })
  } catch (err) { next(err) }
})

<<<<<<< HEAD
// Complete profile of one student: every stored field (secrets stripped).
router.get('/students/:id/full', async (req, res, next) => {
  try {
    if (!/^[a-f\d]{24}$/i.test(req.params.id)) return res.status(404).json({ message: 'Student not found.' })
    const data = await loadStudentData({ studentId: req.params.id })
    const user = data.students[0]
    if (!user) return res.status(404).json({ message: 'Student not found.' })
    // Only the question text is read; answer hashes are never sent.
    const withQs = await User.findById(user._id).select('+securityQuestions').lean()
    const profile = buildFullProfile(user, data, withQs?.securityQuestions || [])
    res.json({ profile })
  } catch (err) { next(err) }
})

=======
>>>>>>> b4579973fd31eedb4c204dd72677d5114a638118
// Add a student manually.
router.post('/students', async (req, res, next) => {
  try {
    const { name, email, password, branch, year, phone } = req.body
    if (!name?.trim() || !email?.trim() || !password || String(password).length < 8) {
      return res.status(400).json({ message: 'Name, email, and an 8+ char password are required.' })
    }
    const exists = await User.findOne({ email: email.toLowerCase() })
    if (exists) return res.status(409).json({ message: 'That email is already registered.' })
    const user = await User.create({
      name: name.trim(), email: email.toLowerCase(), password, role: 'student',
      branch: branch || '', year: year || '', phone: phone || '',
      securityQuestions: [],
    })
    res.status(201).json({ student: publicUser(user) })
  } catch (err) { next(err) }
})

// Update a student's details / credentials (email, name, password).
router.patch('/students/:id', async (req, res, next) => {
  try {
    const { name, email, password, branch, year, phone } = req.body
    const user = await User.findById(req.params.id).select('+password')
    if (!user || user.role !== 'student') return res.status(404).json({ message: 'Student not found.' })
    if (email && email.toLowerCase() !== user.email) {
      const clash = await User.findOne({ email: email.toLowerCase() })
      if (clash) return res.status(409).json({ message: 'That email is already in use.' })
      user.email = email.toLowerCase()
    }
    if (name?.trim()) user.name = name.trim()
    if (branch !== undefined) user.branch = branch
    if (year !== undefined) user.year = year
    if (phone !== undefined) user.phone = phone
    if (password) {
      if (String(password).length < 8) return res.status(400).json({ message: 'Password must be 8+ characters.' })
      user.password = password // re-hashed by pre-save hook
    }
    await user.save()
    res.json({ student: publicUser(user) })
  } catch (err) { next(err) }
})

// Delete a student and their recruitment data.
router.delete('/students/:id', async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id)
    if (!user || user.role !== 'student') return res.status(404).json({ message: 'Student not found.' })
    await Promise.all([
      Submission.deleteMany({ student: user._id }),
      RecruitmentApplication.deleteOne({ student: user._id }),
      Result.deleteOne({ student: user._id }),
      user.deleteOne(),
    ])
    res.json({ message: 'Student removed.' })
  } catch (err) { next(err) }
})

// ============ TASKS / QUESTIONS (per domain) ============
router.get('/tasks', async (req, res, next) => {
  try {
    const tasks = await RecruitmentTask.find().sort({ domain: 1, createdAt: -1 })
    res.json({ tasks })
  } catch (err) { next(err) }
})

router.post('/tasks', async (req, res, next) => {
  try {
    const { title, description, domain, deadline, published } = req.body
    if (!title?.trim()) return res.status(400).json({ message: 'Give the task a title.' })
    if (!isDomain(domain)) return res.status(400).json({ message: 'Choose a valid domain.' })
    const task = await RecruitmentTask.create({
      title: title.trim(), description: description || '', domain,
      deadline: deadline || undefined, published: !!published, createdBy: req.user._id,
    })
    res.status(201).json({ task })
  } catch (err) { next(err) }
})

router.patch('/tasks/:id', async (req, res, next) => {
  try {
    const { title, description, domain, deadline, published } = req.body
    const update = {}
    if (title !== undefined) update.title = title.trim()
    if (description !== undefined) update.description = description
    if (domain !== undefined) {
      if (!isDomain(domain)) return res.status(400).json({ message: 'Choose a valid domain.' })
      update.domain = domain
    }
    if (deadline !== undefined) update.deadline = deadline || null
    if (published !== undefined) update.published = !!published
    const task = await RecruitmentTask.findByIdAndUpdate(req.params.id, update, { new: true })
    if (!task) return res.status(404).json({ message: 'Task not found.' })
    res.json({ task })
  } catch (err) { next(err) }
})

router.delete('/tasks/:id', async (req, res, next) => {
  try {
    const task = await RecruitmentTask.findByIdAndDelete(req.params.id)
    if (!task) return res.status(404).json({ message: 'Task not found.' })
    await Submission.deleteMany({ task: task._id })
    res.json({ message: 'Task deleted.' })
  } catch (err) { next(err) }
})

// ============ SUBMISSIONS (grouped by domain) ============
router.get('/submissions', async (req, res, next) => {
  try {
    const { domain } = req.query
    const filter = {}
    if (domain && isDomain(domain)) filter.domain = domain
    const submissions = await Submission.find(filter)
      .sort({ domain: 1, createdAt: -1 })
      .populate('student', 'name email branch year phone whatsapp')
      .populate('task', 'title domain')
    res.json({ submissions })
  } catch (err) { next(err) }
})

// Score / give feedback on a submission.
router.patch('/submissions/:id', async (req, res, next) => {
  try {
    const { score, feedback } = req.body
    const update = { status: 'reviewed' }
    if (score !== undefined && score !== null && score !== '') update.score = Number(score)
    if (feedback !== undefined) update.feedback = feedback
    const submission = await Submission.findByIdAndUpdate(req.params.id, update, { new: true })
      .populate('student', 'name email').populate('task', 'title domain')
    if (!submission) return res.status(404).json({ message: 'Submission not found.' })
    res.json({ submission })
  } catch (err) { next(err) }
})

// ============ RESULTS ============
router.get('/results', async (req, res, next) => {
  try {
    const results = await Result.find().sort({ updatedAt: -1 }).populate('student', 'name email')
    res.json({ results })
  } catch (err) { next(err) }
})

router.put('/results/:studentId', async (req, res, next) => {
  try {
    const { outcome, domain, remarks, published } = req.body
    if (!['selected', 'waitlisted', 'not-selected'].includes(outcome)) {
      return res.status(400).json({ message: 'Choose a valid outcome.' })
    }
    const result = await Result.findOneAndUpdate(
      { student: req.params.studentId },
      {
        student: req.params.studentId, outcome, domain: domain || '', remarks: remarks || '',
        published: !!published, publishedAt: published ? new Date() : undefined,
      },
      { new: true, upsert: true, setDefaultsOnInsert: true },
    ).populate('student', 'name email')
    res.json({ result })
  } catch (err) { next(err) }
})

// ============ NOTIFICATIONS ============
router.get('/notifications', async (req, res, next) => {
  try {
    const notifications = await Notification.find().sort({ createdAt: -1 })
    res.json({ notifications })
  } catch (err) { next(err) }
})

router.post('/notifications', async (req, res, next) => {
  try {
    const { title, body } = req.body
    if (!title?.trim()) return res.status(400).json({ message: 'Give the notice a title.' })
    const notification = await Notification.create({
      title: title.trim(), body: body || '', audience: 'all', createdBy: req.user._id,
    })
    res.status(201).json({ notification })
  } catch (err) { next(err) }
})

router.delete('/notifications/:id', async (req, res, next) => {
  try {
    const n = await Notification.findByIdAndDelete(req.params.id)
    if (!n) return res.status(404).json({ message: 'Notice not found.' })
    res.json({ message: 'Notice deleted.' })
  } catch (err) { next(err) }
})

// ============ PUBLIC BOARD (answer doubts) ============
router.patch('/messages/:id', async (req, res, next) => {
  try {
    const { answer } = req.body
    if (!answer?.trim()) return res.status(400).json({ message: 'Write an answer first.' })
    const message = await Message.findByIdAndUpdate(
      req.params.id,
      { answer: answer.trim(), answeredBy: req.user._id, answeredAt: new Date() },
      { new: true },
    )
    if (!message) return res.status(404).json({ message: 'Message not found.' })
    res.json({ message })
  } catch (err) { next(err) }
})

router.delete('/messages/:id', async (req, res, next) => {
  try {
    const m = await Message.findByIdAndDelete(req.params.id)
    if (!m) return res.status(404).json({ message: 'Message not found.' })
    res.json({ message: 'Message deleted.' })
  } catch (err) { next(err) }
})

<<<<<<< HEAD
// ============ EXCEL EXPORT (real .xlsx, read straight from MongoDB) ============
router.get('/export', async (req, res, next) => {
  try {
    const buf = await buildWorkbook()
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
    res.setHeader('Content-Disposition', `attachment; filename="innovators-quest-${new Date().toISOString().slice(0, 10)}.xlsx"`)
    res.send(Buffer.from(buf))
=======
// ============ EXCEL EXPORT (real .xlsx) ============
router.get('/export', async (req, res, next) => {
  try {
    const [students, applications, submissions, results] = await Promise.all([
      User.find({ role: 'student' }).sort({ createdAt: 1 }).lean(),
      RecruitmentApplication.find().lean(),
      Submission.find().populate('student', 'name email').populate('task', 'title domain').lean(),
      Result.find().lean(),
    ])
    const appByStudent = new Map(applications.map((a) => [String(a.student), a]))
    const resultByStudent = new Map(results.map((r) => [String(r.student), r]))

    // Sheet 1: candidates + their application
    const candidateRows = students.map((s) => {
      const app = appByStudent.get(String(s._id))
      const result = resultByStudent.get(String(s._id))
      return {
        'Full name': s.name,
        'VIT email': s.email,
        'Personal email': s.personalEmail || '',
        Phone: s.phone || '',
        WhatsApp: s.whatsapp || '',
        Instagram: s.instagram || '',
        Year: s.year || '',
        Semester: s.semester || '',
        Branch: s.branch || '',
        CGPA: s.cgpa ? `${s.cgpa}${s.cgpaIsSem1 ? ' (Sem 1)' : ''}` : '',
        Interests: (s.interests || []).map(domainLabel).join(', '),
        'Class 10': app?.class10 || '',
        'Class 12': app?.class12 || '',
        Skills: app?.skills || '',
        Projects: (app?.projects || []).map((p) => (p.title ? `${p.title}: ${p.link}` : p.link)).join(' | '),
        'Core domain': app ? domainLabel(app.coreDomain) : '',
        'Test domains': (app?.testDomains || []).map(domainLabel).join(', '),
        Status: app?.status || 'not applied',
        Result: result?.published ? result.outcome : '',
        Registered: new Date(s.createdAt).toISOString().slice(0, 10),
      }
    })

    // Sheet 2: every submission (sorted by domain)
    const submissionRows = submissions
      .sort((a, b) => String(a.domain).localeCompare(String(b.domain)))
      .map((sub) => ({
        Domain: domainLabel(sub.domain),
        Task: sub.task?.title || '',
        Candidate: sub.student?.name || '',
        'VIT email': sub.student?.email || '',
        Link: sub.link,
        Explanation: sub.note || '',
        Score: sub.score ?? '',
        Feedback: sub.feedback || '',
        Status: sub.status,
        'Submitted at': new Date(sub.createdAt).toISOString().slice(0, 16).replace('T', ' '),
      }))

    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(candidateRows), 'Candidates')
    XLSX.utils.book_append_sheet(
      wb,
      XLSX.utils.json_to_sheet(submissionRows.length ? submissionRows : [{ Note: 'No submissions yet' }]),
      'Submissions',
    )
    const buf = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' })
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
    res.setHeader('Content-Disposition', `attachment; filename="innovators-quest-${new Date().toISOString().slice(0, 10)}.xlsx"`)
    res.send(buf)
>>>>>>> b4579973fd31eedb4c204dd72677d5114a638118
  } catch (err) { next(err) }
})

export default router
