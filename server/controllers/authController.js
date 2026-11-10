import bcrypt from 'bcryptjs'
import User, { normalizeAnswer } from '../models/User.js'
<<<<<<< HEAD
import { encryptAnswer } from '../utils/answerCrypto.js'
import { createCaptcha, verifyCaptcha } from '../utils/captcha.js'
import { secondsLocked, recordFailure, clearFailures } from '../utils/loginLock.js'
=======
>>>>>>> 04e7ab0933fae41fac135cf3ed94c589352582d2
import { signToken, setAuthCookie, clearAuthCookie } from '../utils/token.js'
import { isDomain } from '../utils/domains.js'

// Shape the user object sent to the client (never any secret).
export function publicUser(u) {
  return {
    id: u._id,
    name: u.name,
    email: u.email,
    role: u.role,
    personalEmail: u.personalEmail,
    phone: u.phone,
    whatsapp: u.whatsapp,
    instagram: u.instagram,
    year: u.year,
    semester: u.semester,
    branch: u.branch,
    cgpa: u.cgpa,
    cgpaIsSem1: u.cgpaIsSem1,
    interests: u.interests || [],
    createdAt: u.createdAt,
  }
}

const isEmail = (s) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(s || ''))

export async function register(req, res, next) {
  try {
    const {
      name, email, password, confirmPassword,
      personalEmail, phone, whatsapp, instagram,
      year, semester, branch, cgpa, cgpaIsSem1,
      interests, securityQuestions,
    } = req.body

    if (!name?.trim() || !email?.trim() || !password) {
      return res.status(400).json({ message: 'Full name, VIT email, and password are required.' })
    }
    if (!isEmail(email)) {
      return res.status(400).json({ message: 'Enter a valid email address.' })
    }
    if (String(password).length < 8) {
      return res.status(400).json({ message: 'Password must be at least 8 characters.' })
    }
    if (confirmPassword !== undefined && password !== confirmPassword) {
      return res.status(400).json({ message: 'Passwords do not match.' })
    }
    // Exactly two security questions with non-empty answers.
    if (!Array.isArray(securityQuestions) || securityQuestions.length !== 2 ||
        securityQuestions.some((q) => !q?.question?.trim() || !q?.answer?.trim())) {
      return res.status(400).json({ message: 'Set two security questions, each with an answer.' })
    }
    const cleanInterests = Array.isArray(interests) ? interests.filter(isDomain) : []

    const exists = await User.findOne({ email: email.toLowerCase() })
    if (exists) return res.status(409).json({ message: 'An account with this email already exists.' })

    const hashedQuestions = await Promise.all(
      securityQuestions.map(async (q) => ({
        question: q.question.trim(),
        answerHash: await User.hashAnswer(q.answer),
<<<<<<< HEAD
        answerEnc: encryptAnswer(q.answer),
=======
>>>>>>> 04e7ab0933fae41fac135cf3ed94c589352582d2
      })),
    )

    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase(),
      password,
      role: 'student', // role is never taken from the client
      personalEmail: (personalEmail || '').toLowerCase(),
      phone, whatsapp, instagram,
      year, semester, branch,
      cgpa: cgpa ? String(cgpa) : '',
      cgpaIsSem1: !!cgpaIsSem1,
      interests: cleanInterests,
      securityQuestions: hashedQuestions,
    })

    setAuthCookie(res, signToken(user._id))
    res.status(201).json({ user: publicUser(user) })
  } catch (err) {
    next(err)
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' })
    }
    const user = await User.findOne({ email: email.toLowerCase() }).select('+password')
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password.' })
    }
<<<<<<< HEAD
    // Admins must use /api/auth/admin-login (captcha + lockout), so this
    // student endpoint cannot be used to get around those protections.
    if (user.role === 'admin') {
      return res.status(401).json({ message: 'Invalid email or password.' })
    }
    setAuthCookie(res, signToken(user._id))
    res.json({ user: publicUser(user) })
  } catch (err) {
    next(err)
  }
}

// New image captcha for the admin login form.
export function adminCaptcha(req, res) {
  res.set('Cache-Control', 'no-store')
  res.json(createCaptcha())
}

// Admin login: device lockout -> captcha -> credentials.
export async function adminLogin(req, res, next) {
  try {
    const { email, password, captchaId, captchaAnswer } = req.body
    const wait = secondsLocked(req.ip)
    if (wait) {
      return res.status(429).json({ message: 'Too many failed attempts from this device.', retryAfter: wait })
    }
    const fail = (message) => {
      const { retryAfter, attemptsLeft } = recordFailure(req.ip)
      return res.status(retryAfter ? 429 : 401).json({
        message: retryAfter ? 'Too many failed attempts from this device.' : message,
        retryAfter, attemptsLeft,
      })
    }
    if (!email || !password) return res.status(400).json({ message: 'Email and password are required.' })
    if (!verifyCaptcha(captchaId, captchaAnswer)) return fail('Captcha is incorrect or expired.')

    const user = await User.findOne({ email: String(email).toLowerCase() }).select('+password')
    if (!user || user.role !== 'admin' || !(await user.comparePassword(password))) {
      return fail('Invalid email or password.')
    }
    clearFailures(req.ip)
=======
>>>>>>> 04e7ab0933fae41fac135cf3ed94c589352582d2
    setAuthCookie(res, signToken(user._id))
    res.json({ user: publicUser(user) })
  } catch (err) {
    next(err)
  }
}

export async function logout(req, res) {
  clearAuthCookie(res)
  res.json({ message: 'Logged out.' })
}

// Step 1 of reset: look up the account's two security questions by email.
export async function getSecurityQuestions(req, res, next) {
  try {
    const { email } = req.body
    const user = await User.findOne({ email: (email || '').toLowerCase() }).select('+securityQuestions')
    if (!user || !user.securityQuestions?.length) {
      return res.status(404).json({ message: 'No account with security questions was found for that email.' })
    }
    res.json({
      email: user.email,
      questions: user.securityQuestions.map((q) => q.question),
    })
  } catch (err) {
    next(err)
  }
}

// Step 2 of reset: verify both answers, then set the new password.
export async function resetWithAnswers(req, res, next) {
  try {
    const { email, answers, newPassword } = req.body
    if (!Array.isArray(answers) || answers.length !== 2) {
      return res.status(400).json({ message: 'Answer both security questions.' })
    }
    if (!newPassword || String(newPassword).length < 8) {
      return res.status(400).json({ message: 'New password must be at least 8 characters.' })
    }
    const user = await User.findOne({ email: (email || '').toLowerCase() }).select('+securityQuestions +password')
    if (!user || user.securityQuestions?.length !== 2) {
      return res.status(400).json({ message: 'Could not verify this account.' })
    }
    const ok = await Promise.all(
      user.securityQuestions.map((q, i) => bcrypt.compare(normalizeAnswer(answers[i]), q.answerHash)),
    )
    if (!ok.every(Boolean)) {
      return res.status(401).json({ message: 'One or more answers are incorrect.' })
    }
    user.password = newPassword
    await user.save()
    res.json({ message: 'Password updated. You can now log in.' })
  } catch (err) {
    next(err)
  }
}
