// Reversible (AES-256-GCM) storage for security-question answers, used ONLY so
// an admin can view them. Password recovery still uses the bcrypt answerHash,
// which is unchanged. Set ANSWER_ENC_KEY in .env (any long random string).
import crypto from 'crypto'

const key = () =>
  crypto.createHash('sha256').update(process.env.ANSWER_ENC_KEY || `${process.env.JWT_SECRET}:answers`).digest()

export function encryptAnswer(text) {
  const iv = crypto.randomBytes(12)
  const cipher = crypto.createCipheriv('aes-256-gcm', key(), iv)
  const data = Buffer.concat([cipher.update(String(text).trim(), 'utf8'), cipher.final()])
  return [iv, cipher.getAuthTag(), data].map((b) => b.toString('base64')).join('.')
}

export function decryptAnswer(payload) {
  if (!payload) return null // student registered before this feature
  try {
    const [iv, tag, data] = payload.split('.').map((s) => Buffer.from(s, 'base64'))
    const d = crypto.createDecipheriv('aes-256-gcm', key(), iv)
    d.setAuthTag(tag)
    return Buffer.concat([d.update(data), d.final()]).toString('utf8')
  } catch {
    return null // key changed or data damaged
  }
}
