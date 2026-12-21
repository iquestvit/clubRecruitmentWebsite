import { Router } from 'express'
import mongoose from 'mongoose'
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
import { loadStudentData, buildFullProfile } from '../utils/studentData.js'
import { decryptAnswer } from '../utils/answerCrypto.js'
import { buildWorkbook } from '../utils/exportWorkbook.js'

const router = Router()
router.use(protect, adminOnly) // every admin route gated server-side

const escapeRegex = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const isEmail = (s) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(s || '').trim())
const cleanEmail = (s) => String(s || '').trim().toLowerCase()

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
    const safePage = Math.max(1, parseInt(page, 10) || 1)
    const safeLimit = Math.min(500, Math.max(1, parseInt(limit, 10) || 50))
    const filter = { role: 'student' }
    const trimmedQ = String(q || '').trim()
    if (trimmedQ) {
      const rx = escapeRegex(trimmedQ)
      filter.$or = [
        { name: { $regex: rx, $options: 'i' } },
        { email: { $regex: rx, $options: 'i' } },
        { branch: { $regex: rx, $options: 'i' } },
      ]
    }
    const skip = (safePage - 1) * safeLimit
    const [items, total] = await Promise.all([
      User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(safeLimit),
      User.countDocuments(filter),
    ])
    res.json({ students: items.map(publicUser), total, page: safePage, limit: safeLimit })
  } catch (err) { next(err) }
})

// Complete profile of one student: every stored field (secrets stripped).
router.get('/students/:id/full', async (req, res, next) => {
  try {
    if (!/^[a-f\d]{24}$/i.test(req.params.id)) return res.status(404).json({ message: 'Student not found.' })
    const data = await loadStudentData({ studentId: req.params.id })
    const user = data.students[0]
    if (!user) return res.status(404).json({ message: 'Student not found.' })
    // Answers come from the encrypted copy only; hashes are never sent.
    const withQs = await User.findById(user._id).select('+securityQuestions').lean()
    const profile = buildFullProfile(user, data,
      (withQs?.securityQuestions || []).map((q) => ({ question: q.question, answer: decryptAnswer(q.answerEnc) })))
    res.json({ profile })
  } catch (err) { next(err) }
})

// Add a student manually.
router.post('/students', async (req, res, next) => {
  try {
    const { name, email, password, branch, year, phone } = req.body
    const normalizedEmail = cleanEmail(email)
    const normalizedName = String(name || '').trim()
    if (!normalizedName || !normalizedEmail || typeof password !== 'string' || password.length < 8) {
      return res.status(400).json({ message: 'Name, email, and an 8+ char password are required.' })
    }
    if (!isEmail(normalizedEmail)) {
      return res.status(400).json({ message: 'Enter a valid email address.' })
    }
    const exists = await User.findOne({ email: normalizedEmail })
    if (exists) return res.status(409).json({ message: 'That email is already registered.' })
    const user = await User.create({
      name: normalizedName, email: normalizedEmail, password, role: 'student',
      branch: String(branch || '').trim(), year: String(year || '').trim(), phone: String(phone || '').trim(),
      securityQuestions: [],
    })
    res.status(201).json({ student: publicUser(user) })
  } catch (err) { next(err) }
})

// Update a student's details / credentials (email, name, password).
router.patch('/students/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: 'Student not found.' })
    const { name, email, password, branch, year, phone } = req.body
    const user = await User.findById(req.params.id).select('+password')
    if (!user || user.role !== 'student') return res.status(404).json({ message: 'Student not found.' })
    if (email !== undefined) {
      const normalizedEmail = cleanEmail(email)
      if (!isEmail(normalizedEmail)) return res.status(400).json({ message: 'Enter a valid email address.' })
      if (normalizedEmail !== user.email) {
        const clash = await User.findOne({ email: normalizedEmail })
        if (clash) return res.status(409).json({ message: 'That email is already in use.' })
        user.email = normalizedEmail
      }
    }
    if (name !== undefined && String(name).trim()) user.name = String(name).trim()
    if (branch !== undefined) user.branch = String(branch || '').trim()
    if (year !== undefined) user.year = String(year || '').trim()
    if (phone !== undefined) user.phone = String(phone || '').trim()
    if (password) {
      if (typeof password !== 'string' || password.length < 8) return res.status(400).json({ message: 'Password must be 8+ characters.' })
      user.password = password // re-hashed by pre-save hook
    }
    await user.save()
    res.json({ student: publicUser(user) })
  } catch (err) { next(err) }
})

// Delete a student and their recruitment data.
router.delete('/students/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: 'Student not found.' })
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
    const cleanTitle = String(title || '').trim()
    if (!cleanTitle) return res.status(400).json({ message: 'Give the task a title.' })
    if (!isDomain(domain)) return res.status(400).json({ message: 'Choose a valid domain.' })
    let parsedDeadline
    if (deadline) {
      parsedDeadline = new Date(deadline)
      if (Number.isNaN(parsedDeadline.getTime())) {
        return res.status(400).json({ message: 'Enter a valid deadline.' })
      }
    }
    const task = await RecruitmentTask.create({
      title: cleanTitle, description: String(description || ''), domain,
      deadline: parsedDeadline, published: !!published, createdBy: req.user._id,
    })
    res.status(201).json({ task })
  } catch (err) { next(err) }
})

router.patch('/tasks/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: 'Task not found.' })
    const { title, description, domain, deadline, published } = req.body
    const update = {}
    if (title !== undefined) {
      const cleanTitle = String(title || '').trim()
      if (!cleanTitle) return res.status(400).json({ message: 'Give the task a title.' })
      update.title = cleanTitle
    }
    if (description !== undefined) update.description = String(description || '')
    if (domain !== undefined) {
      if (!isDomain(domain)) return res.status(400).json({ message: 'Choose a valid domain.' })
      update.domain = domain
    }
    if (deadline !== undefined) {
      if (!deadline) {
        update.deadline = null
      } else {
        const parsedDeadline = new Date(deadline)
        if (Number.isNaN(parsedDeadline.getTime())) {
          return res.status(400).json({ message: 'Enter a valid deadline.' })
        }
        update.deadline = parsedDeadline
      }
    }
    if (published !== undefined) update.published = !!published
    const task = await RecruitmentTask.findByIdAndUpdate(req.params.id, update, { new: true })
    if (!task) return res.status(404).json({ message: 'Task not found.' })
    res.json({ task })
  } catch (err) { next(err) }
})

router.delete('/tasks/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: 'Task not found.' })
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
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: 'Submission not found.' })
    const { score, feedback } = req.body
    const update = { status: 'reviewed' }
    if (score !== undefined) {
      if (score === null || score === '') {
        update.score = null
      } else {
        const parsedScore = Number(score)
        if (!Number.isFinite(parsedScore) || parsedScore < 0) {
          return res.status(400).json({ message: 'Score must be a non-negative number.' })
        }
        update.score = parsedScore
      }
    }
    if (feedback !== undefined) update.feedback = String(feedback || '')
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
    if (!mongoose.isValidObjectId(req.params.studentId)) return res.status(404).json({ message: 'Student not found.' })
    const student = await User.findOne({ _id: req.params.studentId, role: 'student' }).select('_id')
    if (!student) return res.status(404).json({ message: 'Student not found.' })
    const { outcome, domain, remarks, published } = req.body
    if (!['selected', 'waitlisted', 'not-selected'].includes(outcome)) {
      return res.status(400).json({ message: 'Choose a valid outcome.' })
    }
    if (domain && !isDomain(domain)) {
      return res.status(400).json({ message: 'Choose a valid domain.' })
    }
    const result = await Result.findOneAndUpdate(
      { student: req.params.studentId },
      {
        student: req.params.studentId, outcome, domain: domain || '', remarks: String(remarks || ''),
        published: !!published, publishedAt: published ? new Date() : null,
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

// ============ EXCEL EXPORT (real .xlsx, read straight from MongoDB) ============
router.get('/export', async (req, res, next) => {
  try {
    const buf = await buildWorkbook()
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
    res.setHeader('Content-Disposition', `attachment; filename="innovators-quest-${new Date().toISOString().slice(0, 10)}.xlsx"`)
    res.send(Buffer.from(buf))
  } catch (err) { next(err) }
})

export default router
