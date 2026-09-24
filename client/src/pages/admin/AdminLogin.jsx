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
        </button>
      </form>
    </AuthLayout>
  )
}
