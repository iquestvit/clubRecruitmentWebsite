import { Router } from 'express'
import { protect } from '../middleware/auth.js'
import { getProfile } from '../controllers/studentController.js'

const router = Router()

router.get('/profile', protect, getProfile)

export default router
