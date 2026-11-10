// Limits admin login tries per device (IP address). 5 failed tries lock that
// device for 15 minutes; every repeat lockout doubles the time (max 24 hours).
// Kept in memory, so a server restart clears it.
const MAX_TRIES = 5
const BASE_LOCK_MS = 15 * 60 * 1000
const MAX_LOCK_MS = 24 * 60 * 60 * 1000
const devices = new Map() // ip -> { fails, strikes, lockedUntil }

setInterval(() => {
  for (const [ip, d] of devices) if (d.lockedUntil < Date.now() - MAX_LOCK_MS) devices.delete(ip)
}, 60 * 60 * 1000).unref()

export function secondsLocked(ip) {
  const d = devices.get(ip)
  return d && d.lockedUntil > Date.now() ? Math.ceil((d.lockedUntil - Date.now()) / 1000) : 0
}

export function recordFailure(ip) {
  const d = devices.get(ip) || { fails: 0, strikes: 0, lockedUntil: 0 }
  d.fails += 1
  if (d.fails >= MAX_TRIES) {
    d.lockedUntil = Date.now() + Math.min(BASE_LOCK_MS * 2 ** d.strikes, MAX_LOCK_MS)
    d.strikes += 1
    d.fails = 0
  }
  d.last = Date.now()
  devices.set(ip, d)
  return { retryAfter: secondsLocked(ip), attemptsLeft: MAX_TRIES - d.fails }
}

export function clearFailures(ip) {
  devices.delete(ip)
}
