<<<<<<< HEAD
import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, RefreshCw } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import api from '../../lib/api'
import AuthLayout from '../../components/layout/AuthLayout'

const mmss = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

export default function AdminLogin() {
  const { adminLogin } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [captcha, setCaptcha] = useState({ id: '', image: '' })
  const [captchaAnswer, setCaptchaAnswer] = useState('')
  const [error, setError] = useState('')
  const [attemptsLeft, setAttemptsLeft] = useState(null)
  const [lockSeconds, setLockSeconds] = useState(0) // countdown while this device is locked
  const [busy, setBusy] = useState(false)

  const loadCaptcha = useCallback(async () => {
    setCaptchaAnswer('')
    try {
      const res = await api.get('/api/auth/admin-captcha')
      setCaptcha(res.data)
    } catch {
      setCaptcha({ id: '', image: '' })
    }
  }, [])

  useEffect(() => { loadCaptcha() }, [loadCaptcha])

  // Tick the lockout timer down once a second.
  useEffect(() => {
    if (lockSeconds <= 0) return undefined
    const t = setTimeout(() => setLockSeconds((s) => s - 1), 1000)
    return () => clearTimeout(t)
  }, [lockSeconds])

  async function submit(e) {
    e.preventDefault()
    if (lockSeconds > 0) return
    setError(''); setBusy(true)
    try {
      await adminLogin({ email, password, captchaId: captcha.id, captchaAnswer })
      navigate('/admin', { replace: true })
    } catch (err) {
      setError(err.message)
      setAttemptsLeft(err.data?.attemptsLeft ?? null)
      if (err.data?.retryAfter) setLockSeconds(err.data.retryAfter)
      loadCaptcha() // every captcha is single-use
    } finally { setBusy(false) }
  }

  const locked = lockSeconds > 0

  return (
    <AuthLayout title="Admin login" subtitle="Recruitment team access only."
      footer={<Link to="/" className="font-semibold text-brand-deep">Back to home</Link>}>
      {error && (
        <p className="field-error mb-4 rounded-card bg-brand-soft p-3">
          {error}
          {locked && <> Try again in <strong>{mmss(lockSeconds)}</strong>.</>}
          {!locked && attemptsLeft !== null && attemptsLeft <= 3 && <> {attemptsLeft} {attemptsLeft === 1 ? 'try' : 'tries'} left before this device is locked.</>}
        </p>
      )}
      <form onSubmit={submit} className="space-y-4" noValidate>
        <div>
          <label className="field-label">Admin email</label>
          <input className="field" value={email} onChange={(e) => setEmail(e.target.value)} inputMode="email" autoComplete="email" disabled={locked} />
        </div>
        <div>
          <label className="field-label">Password</label>
          <div className="relative">
            <input type={showPassword ? 'text' : 'password'} className="field pr-12" value={password}
              onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" disabled={locked} />
            <button type="button" onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? 'Hide password' : 'Show password'} aria-pressed={showPassword}
              className="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-ink-soft hover:bg-surface-page hover:text-ink">
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>
        <div>
          <label className="field-label">Captcha</label>
          <div className="flex items-center gap-2">
            {captcha.image
              ? <img src={captcha.image} alt="Captcha: type the characters shown" width="170" height="50" className="h-[50px] rounded-card border border-line" />
              : <div className="flex h-[50px] w-[170px] items-center justify-center rounded-card border border-line text-xs text-ink-soft">Captcha unavailable</div>}
            <button type="button" onClick={loadCaptcha} disabled={locked} aria-label="New captcha" title="New captcha"
              className="flex h-9 w-9 items-center justify-center rounded-full text-ink-soft hover:bg-surface-page hover:text-ink">
              <RefreshCw size={16} />
            </button>
          </div>
          <input className="field mt-2" value={captchaAnswer} onChange={(e) => setCaptchaAnswer(e.target.value)}
            placeholder="Type the characters above" autoComplete="off" autoCapitalize="characters" spellCheck="false" disabled={locked} />
        </div>
        <button type="submit" disabled={busy || locked || !captcha.id} className="btn-primary btn-block py-3 text-base">
          {locked ? `Locked - try again in ${mmss(lockSeconds)}` : busy ? 'Logging in…' : 'Log in'}
=======
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import AuthLayout from '../../components/layout/AuthLayout'

export default function AdminLogin() {
  const { login, logout } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setError(''); setBusy(true)
    try {
      const user = await login(email, password)
      if (user.role !== 'admin') {
        await logout()
        setError('This account is not an admin.')
        return
      }
      navigate('/admin', { replace: true })
    } catch (err) {
      setError(err.message)
    } finally { setBusy(false) }
  }

  return (
    <AuthLayout title="Admin login" subtitle="Recruitment team access only."
      footer={<Link to="/" className="font-semibold text-brand-deep">Back to home</Link>}>
      {error && <p className="field-error mb-4 rounded-card bg-brand-soft p-3">{error}</p>}
      <form onSubmit={submit} className="space-y-4" noValidate>
        <div>
          <label className="field-label">Admin email</label>
          <input className="field" value={email} onChange={(e) => setEmail(e.target.value)} inputMode="email" autoComplete="email" />
        </div>
        <div>
          <label className="field-label">Password</label>
          <input type="password" className="field" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
        </div>
        <button type="submit" disabled={busy} className="btn-primary btn-block py-3 text-base">
          {busy ? 'Logging in…' : 'Log in'}
>>>>>>> 04e7ab0933fae41fac135cf3ed94c589352582d2
        </button>
      </form>
    </AuthLayout>
  )
}
