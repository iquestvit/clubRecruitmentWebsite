import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
<<<<<<< HEAD
import { Eye, EyeOff } from 'lucide-react'
=======
>>>>>>> b4579973fd31eedb4c204dd72677d5114a638118
import { useAuth } from '../context/AuthContext'
import AuthLayout from '../components/layout/AuthLayout'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
<<<<<<< HEAD
  const [showPassword, setShowPassword] = useState(false)
=======
>>>>>>> b4579973fd31eedb4c204dd72677d5114a638118

  async function submit(e) {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      const user = await login(email, password)
      navigate(user.role === 'admin' ? '/admin' : '/dashboard', { replace: true })
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Log in to your Innovators Quest account."
      footer={<>New here? <Link to="/register" className="font-semibold text-brand-deep">Create an account</Link></>}
    >
      {error && <p className="field-error mb-4 rounded-card bg-brand-soft p-3">{error}</p>}
      <form onSubmit={submit} className="space-y-4" noValidate>
        <div>
          <label className="field-label">VIT email</label>
          <input className="field" value={email} onChange={(e) => setEmail(e.target.value)}
            inputMode="email" autoComplete="email" />
        </div>
        <div>
          <div className="flex items-center justify-between">
            <label className="field-label mb-0">Password</label>
            <Link to="/forgot-password" className="text-xs font-semibold text-brand-deep">Forgot password?</Link>
          </div>
<<<<<<< HEAD
          <div className="relative mt-1.5">
            <input type={showPassword ? 'text' : 'password'} className="field pr-12" value={password}
              onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
            <button type="button" onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? 'Hide password' : 'Show password'} aria-pressed={showPassword}
              className="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-ink-soft hover:bg-surface-page hover:text-ink">
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
=======
          <input type="password" className="field mt-1.5" value={password}
            onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
>>>>>>> b4579973fd31eedb4c204dd72677d5114a638118
        </div>
        <button type="submit" disabled={busy} className="btn-primary btn-block py-3 text-base">
          {busy ? 'Logging in…' : 'Log in'}
        </button>
      </form>
    </AuthLayout>
  )
}
