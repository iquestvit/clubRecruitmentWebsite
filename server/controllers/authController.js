import bcrypt from 'bcryptjs'
import User, { normalizeAnswer } from '../models/User.js'
import { encryptAnswer } from '../utils/answerCrypto.js'
import { createCaptcha, verifyCaptcha } from '../utils/captcha.js'
import { secondsLocked, recordFailure, clearFailures } from '../utils/loginLock.js'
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

const isEmail = (s) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(s || '').trim())
const cleanEmail = (s) => String(s || '').trim().toLowerCase()

export async function register(req, res, next) {
  try {
    const {
      name, email, password, confirmPassword,
      personalEmail, phone, whatsapp, instagram,
      year, semester, branch, cgpa, cgpaIsSem1,
      interests, securityQuestions,
    } = req.body

    const normalizedName = String(name || '').trim()
    const normalizedEmail = cleanEmail(email)
    const normalizedPersonalEmail = cleanEmail(personalEmail)
    const normalizedPassword = typeof password === 'string' ? password : ''

    if (!normalizedName || !normalizedEmail || !normalizedPassword) {
      return res.status(400).json({ message: 'Full name, VIT email, and password are required.' })
    }
    if (!isEmail(normalizedEmail)) {
      return res.status(400).json({ message: 'Enter a valid email address.' })
    }
    if (normalizedPersonalEmail && !isEmail(normalizedPersonalEmail)) {
      return res.status(400).json({ message: 'Enter a valid personal email address.' })
    }
    if (normalizedPassword.length < 8) {
      return res.status(400).json({ message: 'Password must be at least 8 characters.' })
    }
    if (confirmPassword !== undefined && normalizedPassword !== confirmPassword) {
      return res.status(400).json({ message: 'Passwords do not match.' })
    }
    // Exactly two security questions with non-empty answers.
    if (!Array.isArray(securityQuestions) || securityQuestions.length !== 2 ||
        securityQuestions.some((q) => !String(q?.question || '').trim() || !String(q?.answer || '').trim())) {
      return res.status(400).json({ message: 'Set two security questions, each with an answer.' })
    }
    const cleanInterests = Array.isArray(interests) ? interests.filter(isDomain) : []

    const exists = await User.findOne({ email: normalizedEmail })
    if (exists) return res.status(409).json({ message: 'An account with this email already exists.' })

    const hashedQuestions = await Promise.all(
      securityQuestions.map(async (q) => ({
        question: String(q.question).trim(),
        answerHash: await User.hashAnswer(String(q.answer)),
        answerEnc: encryptAnswer(String(q.answer)),
      })),
    )

    const user = await User.create({
      name: normalizedName,
      email: normalizedEmail,
      password: normalizedPassword,
      role: 'student', // role is never taken from the client
      personalEmail: normalizedPersonalEmail,
      phone: String(phone || '').trim(),
      whatsapp: String(whatsapp || '').trim(),
      instagram: String(instagram || '').trim(),
      year: String(year || '').trim(),
      semester: String(semester || '').trim(),
      branch: String(branch || '').trim(),
      cgpa: cgpa ? String(cgpa).trim() : '',
      cgpaIsSem1: !!cgpaIsSem1,
      interests: cleanInterests,
      securityQuestions: hashedQuestions,
    })

    const token = signToken(user._id)
    setAuthCookie(res, token)
    res.status(201).json({ user: publicUser(user), token })
  } catch (err) {
    next(err)
  }
}

export async function login(req, res, next) {
  try {
    const normalizedEmail = cleanEmail(req.body?.email)
    const password = typeof req.body?.password === 'string' ? req.body.password : ''
    if (!normalizedEmail || !password) {
      return res.status(400).json({ message: 'Email and password are required.' })
    }
    const user = await User.findOne({ email: normalizedEmail }).select('+password')
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password.' })
    }
    // Admins must use /api/auth/admin-login (captcha + lockout), so this
    // student endpoint cannot be used to get around those protections.
    if (user.role === 'admin') {
      return res.status(401).json({ message: 'Invalid email or password.' })
    }
    const token = signToken(user._id)
    setAuthCookie(res, token)
    res.json({ user: publicUser(user), token })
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
    const normalizedEmail = cleanEmail(email)
    if (!normalizedEmail || typeof password !== 'string' || !password) return res.status(400).json({ message: 'Email and password are required.' })
    if (!verifyCaptcha(captchaId, captchaAnswer)) return fail('Captcha is incorrect or expired.')

    const user = await User.findOne({ email: normalizedEmail }).select('+password')
    if (!user || user.role !== 'admin' || !(await user.comparePassword(password))) {
      return fail('Invalid email or password.')
    }
    clearFailures(req.ip)
    const token = signToken(user._id)
    setAuthCookie(res, token)
    res.json({ user: publicUser(user), token })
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
    const normalizedEmail = cleanEmail(req.body?.email)
    if (!normalizedEmail) {
      return res.status(400).json({ message: 'Enter your VIT email.' })
    }
    const user = await User.findOne({ email: normalizedEmail }).select('+securityQuestions')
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
    const normalizedEmail = cleanEmail(req.body?.email)
    const { answers, newPassword } = req.body
    if (!Array.isArray(answers) || answers.length !== 2 || answers.some((a) => !String(a || '').trim())) {
      return res.status(400).json({ message: 'Answer both security questions.' })
    }
    if (typeof newPassword !== 'string' || newPassword.length < 8) {
      return res.status(400).json({ message: 'New password must be at least 8 characters.' })
    }
    const user = await User.findOne({ email: normalizedEmail }).select('+securityQuestions +password')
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
