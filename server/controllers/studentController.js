import { publicUser } from './authController.js'

// Returns the currently authenticated user (used to restore the session).
export async function getProfile(req, res) {
  res.json({ user: publicUser(req.user) })
}
