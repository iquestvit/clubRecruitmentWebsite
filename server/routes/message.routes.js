import { Router } from 'express'
import { protect } from '../middleware/auth.js'
import Message from '../models/Message.js'

const router = Router()

// Whole public board, newest first (announcements + doubts).
router.get('/', protect, async (req, res, next) => {
  try {
    const messages = await Message.find().sort({ createdAt: -1 }).limit(200)
    res.json({ messages })
  } catch (err) {
    next(err)
  }
})

// Post a doubt (student) or an announcement (admin).
router.post('/', protect, async (req, res, next) => {
  try {
    const { body } = req.body
    if (!body?.trim()) return res.status(400).json({ message: 'Write something first.' })
    const isAdmin = req.user.role === 'admin'
    const message = await Message.create({
      author: req.user._id,
      authorName: req.user.name,
      authorRole: req.user.role,
      kind: isAdmin ? 'announcement' : 'question',
      body: body.trim(),
    })
    res.status(201).json({ message })
  } catch (err) {
    next(err)
  }
})

export default router
