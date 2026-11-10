// Self-hosted image captcha (no third-party service, no extra packages).
// Each captcha is single-use and expires after 5 minutes.
import crypto from 'crypto'

const store = new Map() // id -> { answer, expires }
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789' // no 0/O/1/I confusion
const rnd = (n) => crypto.randomInt(n)

export function createCaptcha() {
  if (store.size > 2000) store.clear() // memory guard against spamming the endpoint
  const answer = Array.from({ length: 5 }, () => ALPHABET[rnd(ALPHABET.length)]).join('')
  const id = crypto.randomBytes(16).toString('hex')
  store.set(id, { answer, expires: Date.now() + 5 * 60 * 1000 })

  const letters = [...answer].map((c, i) =>
    `<text x="${18 + i * 28}" y="${34 + rnd(8)}" font-size="${26 + rnd(6)}" font-family="monospace" font-weight="bold" fill="#3a3a3a" transform="rotate(${rnd(31) - 15} ${24 + i * 28} 28)">${c}</text>`).join('')
  const lines = Array.from({ length: 5 }, () =>
    `<line x1="${rnd(170)}" y1="${rnd(50)}" x2="${rnd(170)}" y2="${rnd(50)}" stroke="#9a9a9a" stroke-width="1.5"/>`).join('')
  const dots = Array.from({ length: 30 }, () => `<circle cx="${rnd(170)}" cy="${rnd(50)}" r="1.2" fill="#7a7a7a"/>`).join('')
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="170" height="50" viewBox="0 0 170 50"><rect width="170" height="50" fill="#f4f4f5"/>${lines}${letters}${dots}</svg>`
  return { id, image: `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}` }
}

// Always consumes the captcha, so a wrong guess needs a fresh one.
export function verifyCaptcha(id, answer) {
  const entry = store.get(id)
  store.delete(id)
  if (!entry || entry.expires < Date.now()) return false
  return String(answer || '').trim().toUpperCase() === entry.answer
}
