import jwt from 'jsonwebtoken'
import User from '../models/User.js'

// Verifies the JWT from the Authorization header or HTTP-only cookie and attaches req.user.
export async function protect(req, res, next) {
  try {
    const authHeader = req.headers?.authorization || ''
    const bearer = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : ''
    const token = bearer || req.cookies?.token
    if (!token) return res.status(401).json({ message: 'Not authenticated.' })
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    const user = await User.findById(decoded.id)
    if (!user) return res.status(401).json({ message: 'Session no longer valid.' })
    req.user = user
    next()
  } catch {
    return res.status(401).json({ message: 'Not authenticated.' })
  }
}

// Must run after protect. Guards admin-only endpoints server-side.
export function adminOnly(req, res, next) {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access required.' })
  }
  next()
}
