import { Router } from 'express'
import { authLimiter } from '../middleware/rateLimiter.js'
import {
  register, login, logout, adminCaptcha, adminLogin,
  getSecurityQuestions, resetWithAnswers,
} from '../controllers/authController.js'

const router = Router()

router.post('/register', authLimiter, register)
router.post('/login', authLimiter, login)
router.get('/admin-captcha', adminCaptcha)
router.post('/admin-login', adminLogin) // lockout in controller; no authLimiter so the timer is the only throttle
router.post('/logout', logout)
router.post('/security-questions', authLimiter, getSecurityQuestions)
router.post('/reset-with-answers', authLimiter, resetWithAnswers)

export default router
