import { Router } from 'express'
import { protect } from '../middleware/auth.js'
import Notification from '../models/Notification.js'

const router = Router()

router.get('/', protect, async (req, res, next) => {
  try {
    const notifications = await Notification.find({
      audience: { $in: ['all', 'students'] },
    }).sort({ createdAt: -1 })
    res.json({ notifications })
  } catch (err) {
    next(err)
  }
})

export default router
