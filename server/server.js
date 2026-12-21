import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import cookieParser from 'cookie-parser'
import mongoSanitize from 'express-mongo-sanitize'

import { connectDB } from './config/db.js'
import { apiLimiter } from './middleware/rateLimiter.js'
import { notFound, errorHandler } from './middleware/errorHandler.js'

import authRoutes from './routes/auth.routes.js'
import studentRoutes from './routes/student.routes.js'
import recruitmentRoutes from './routes/recruitment.routes.js'
import notificationRoutes from './routes/notification.routes.js'
import messageRoutes from './routes/message.routes.js'
import adminRoutes from './routes/admin.routes.js'

const app = express()

// Behind a proxy (Render, Nginx...) set TRUST_PROXY=1 so req.ip is the real
// visitor and the per-device admin lockout works.
if (process.env.TRUST_PROXY) app.set('trust proxy', Number(process.env.TRUST_PROXY) || 1)

// --- Core middleware ---
app.use(express.json({ limit: '100kb' }))
app.use(cookieParser())
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((o) => o.trim().replace(/\/+$/, ''))
  .filter(Boolean)

app.use(
  cors({
    origin(origin, cb) {
      if (!origin) return cb(null, true)
      const clean = origin.replace(/\/+$/, '')
      return cb(null, allowedOrigins.includes(clean))
    },
    credentials: true, // allow the auth cookie across origins
  }),
)
// Strip $ and . from user input to block NoSQL/MongoDB operator injection.
app.use(mongoSanitize())

app.get('/api/health', (req, res) => res.json({ ok: true }))

// --- Routes ---
app.use('/api', apiLimiter)
app.use('/api/auth', authRoutes)
app.use('/api/students', studentRoutes)
app.use('/api/recruitment', recruitmentRoutes)
app.use('/api/notifications', notificationRoutes)
app.use('/api/messages', messageRoutes)
app.use('/api/admin', adminRoutes)

// --- Errors ---
app.use(notFound)
app.use(errorHandler)

const PORT = process.env.PORT || 5000

// Start the HTTP server first so health checks pass, then connect to Mongo
// and keep retrying in the background if it isn't reachable yet.
app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`))

async function connectWithRetry(attempt = 1) {
  try {
    await connectDB(process.env.MONGO_URI)
  } catch (err) {
    const wait = Math.min(30000, attempt * 3000)
    console.error(`MongoDB connection failed (attempt ${attempt}): ${err.message}. Retrying in ${wait / 1000}s...`)
    setTimeout(() => connectWithRetry(attempt + 1), wait)
  }
}
connectWithRetry()

export default app
