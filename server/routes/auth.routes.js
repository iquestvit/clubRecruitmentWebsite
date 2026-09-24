import { Router } from 'express'
import { authLimiter } from '../middleware/rateLimiter.js'
import {
  register, login, logout,
  getSecurityQuestions, resetWithAnswers,
} from '../controllers/authController.js'

const router = Router()

router.post('/register', authLimiter, register)
router.post('/login', authLimiter, login)
router.post('/logout', logout)
router.post('/security-questions', authLimiter, getSecurityQuestions)
router.post('/reset-with-answers', authLimiter, resetWithAnswers)

export default router
