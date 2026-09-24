import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import AuthLayout from '../components/layout/AuthLayout'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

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
          <input type="password" className="field mt-1.5" value={password}
            onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
        </div>
        <button type="submit" disabled={busy} className="btn-primary btn-block py-3 text-base">
          {busy ? 'Logging in…' : 'Log in'}
        </button>
      </form>
    </AuthLayout>
  )
}
