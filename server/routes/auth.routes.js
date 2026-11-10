import { Router } from 'express'
import { authLimiter } from '../middleware/rateLimiter.js'
import {
<<<<<<< HEAD
  register, login, logout, adminCaptcha, adminLogin,
=======
  register, login, logout,
>>>>>>> 04e7ab0933fae41fac135cf3ed94c589352582d2
  getSecurityQuestions, resetWithAnswers,
} from '../controllers/authController.js'

const router = Router()

router.post('/register', authLimiter, register)
router.post('/login', authLimiter, login)
<<<<<<< HEAD
router.get('/admin-captcha', adminCaptcha)
router.post('/admin-login', adminLogin) // lockout in controller; no authLimiter so the timer is the only throttle
=======
>>>>>>> 04e7ab0933fae41fac135cf3ed94c589352582d2
router.post('/logout', logout)
router.post('/security-questions', authLimiter, getSecurityQuestions)
router.post('/reset-with-answers', authLimiter, resetWithAnswers)

export default router
