import { Router } from 'express'
import mongoose from 'mongoose'
import { protect } from '../middleware/auth.js'
import RecruitmentApplication from '../models/RecruitmentApplication.js'
import RecruitmentTask from '../models/RecruitmentTask.js'
import Submission from '../models/Submission.js'
import Result from '../models/Result.js'
import { isValidSubmissionLink } from '../utils/validateLink.js'
import { isDomain } from '../utils/domains.js'

const router = Router()

// --- The small pre-test form (create or update). ---
router.post('/application', protect, async (req, res, next) => {
  try {
    const { class10, class12, skills, projects, coreDomain } = req.body
    if (!isDomain(coreDomain)) {
      return res.status(400).json({ message: 'Choose a valid core domain.' })
    }
    const cleanProjects = Array.isArray(projects)
      ? projects
          .filter((p) => typeof p?.link === 'string' && p.link.trim())
          .map((p) => ({ title: String(p.title || '').trim(), link: p.link.trim() }))
      : []
    for (const p of cleanProjects) {
      if (!isValidSubmissionLink(p.link)) {
        return res.status(400).json({ message: `Project link must be a GitHub or public Google Drive URL: ${p.link}` })
      }
    }
    const application = await RecruitmentApplication.findOneAndUpdate(
      { student: req.user._id },
      {
        student: req.user._id,
        class10: String(class10 || '').trim(),
        class12: String(class12 || '').trim(),
        skills: String(skills || '').trim(),
        projects: cleanProjects,
        coreDomain,
      },
      { new: true, upsert: true, setDefaultsOnInsert: true },
    )
    res.status(201).json({ application })
  } catch (err) {
    next(err)
  }
})

// My application (or null).
router.get('/application', protect, async (req, res, next) => {
  try {
    const application = await RecruitmentApplication.findOne({ student: req.user._id })
    res.json({ application })
  } catch (err) {
    next(err)
  }
})

// Lock in up to two domains to attempt, and move to "test-started".
router.post('/test/start', protect, async (req, res, next) => {
  try {
    const { testDomains } = req.body
    const clean = Array.isArray(testDomains) ? [...new Set(testDomains.filter(isDomain))] : []
    if (clean.length < 1 || clean.length > 2) {
      return res.status(400).json({ message: 'Select one or two domains to attempt.' })
    }
    const application = await RecruitmentApplication.findOne({ student: req.user._id })
    if (!application) {
      return res.status(400).json({ message: 'Fill the application form first.' })
    }
    if (application.status === 'closed') {
      return res.status(403).json({ message: 'Your application is closed.' })
    }
    application.testDomains = clean
    if (application.status === 'form-submitted') application.status = 'test-started'
    await application.save()
    res.json({ application })
  } catch (err) {
    next(err)
  }
})

// Published tasks for the domains the student chose (only after applying & selecting domains).
router.get('/tasks', protect, async (req, res, next) => {
  try {
    const application = await RecruitmentApplication.findOne({ student: req.user._id })
    if (!application) {
      return res.status(403).json({ message: 'Fill the application form first.' })
    }
    if (!application.testDomains?.length) {
      return res.status(403).json({ message: 'Select your test domains first.' })
    }
    const tasks = await RecruitmentTask.find({
      published: true,
      domain: { $in: application.testDomains },
    }).sort({ domain: 1, createdAt: 1 })
    res.json({ tasks })
  } catch (err) {
    next(err)
  }
})

// Submit or resubmit work for a task (link validated server-side).
router.post('/submissions', protect, async (req, res, next) => {
  try {
    const { taskId, link, note } = req.body
    if (!mongoose.isValidObjectId(taskId)) {
      return res.status(400).json({ message: 'Invalid task ID.' })
    }
    const task = await RecruitmentTask.findById(taskId)
    if (!task || !task.published) {
      return res.status(404).json({ message: 'That task is not available.' })
    }
    const application = await RecruitmentApplication.findOne({ student: req.user._id })
    if (!application) {
      return res.status(403).json({ message: 'Fill the application form first.' })
    }
    if (!application.testDomains?.length || !application.testDomains.includes(task.domain)) {
      return res.status(403).json({ message: 'Choose this domain before submitting tasks for it.' })
    }
    if (application.status === 'closed') {
      return res.status(403).json({ message: 'Submissions are closed for your application.' })
    }
    const cleanLink = String(link || '').trim()
    if (cleanLink && !isValidSubmissionLink(cleanLink)) {
      return res.status(400).json({ message: 'Enter a valid GitHub or public Google Drive link.' })
    }
    const submission = await Submission.findOneAndUpdate(
      { student: req.user._id, task: taskId },
      {
        student: req.user._id, task: taskId, domain: task.domain,
        link: cleanLink, note: String(note || '').trim(), status: 'submitted',
      },
      { new: true, upsert: true, setDefaultsOnInsert: true },
    )
    await RecruitmentApplication.updateOne(
      { student: req.user._id, status: { $in: ['form-submitted', 'test-started'] } },
      { $set: { status: 'test-submitted' } },
    )
    res.status(201).json({ submission })
  } catch (err) {
    next(err)
  }
})

router.get('/submissions', protect, async (req, res, next) => {
  try {
    const submissions = await Submission.find({ student: req.user._id }).populate('task')
    res.json({ submissions })
  } catch (err) {
    next(err)
  }
})

// My published result (or null).
router.get('/result', protect, async (req, res, next) => {
  try {
    const result = await Result.findOne({ student: req.user._id, published: true })
    res.json({ result })
  } catch (err) {
    next(err)
  }
})

export default router
