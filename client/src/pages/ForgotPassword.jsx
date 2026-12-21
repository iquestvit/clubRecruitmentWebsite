import { useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../lib/api'
import AuthLayout from '../components/layout/AuthLayout'

export default function ForgotPassword() {
  const [step, setStep] = useState('email') // 'email' | 'answers' | 'done'
  const [email, setEmail] = useState('')
  const [questions, setQuestions] = useState([])
  const [answers, setAnswers] = useState(['', ''])
  const [newPassword, setNewPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function findAccount(e) {
    e.preventDefault()
    const trimmedEmail = email.trim()
    if (!trimmedEmail) return setError('Enter your VIT email.')
    setError(''); setBusy(true)
    try {
      const res = await api.post('/api/auth/security-questions', { email: trimmedEmail })
      setQuestions(res.data.questions)
      setEmail(res.data.email)
      setStep('answers')
    } catch (err) {
      setError(err.message)
    } finally { setBusy(false) }
  }

  async function reset(e) {
    e.preventDefault()
    setError('')
    if (answers.some((a) => !a.trim())) return setError('Answer both security questions.')
    if (newPassword.length < 8) return setError('New password must be at least 8 characters.')
    if (newPassword !== confirm) return setError('Passwords do not match.')
    setBusy(true)
    try {
      await api.post('/api/auth/reset-with-answers', { email: email.trim(), answers, newPassword })
      setStep('done')
    } catch (err) {
      setError(err.message)
    } finally { setBusy(false) }
  }

  if (step === 'done') {
    return (
      <AuthLayout title="Password updated" subtitle="You can now log in with your new password.">
        <Link to="/login" className="btn-primary btn-block py-3 text-base">Go to login</Link>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout
      title="Reset your password"
      subtitle={step === 'email'
        ? 'Enter your VIT email to find your account.'
        : 'Answer your security questions to set a new password.'}
      footer={<Link to="/login" className="font-semibold text-brand-deep">Back to login</Link>}
    >
      {error && <p className="field-error mb-4 rounded-card bg-brand-soft p-3">{error}</p>}

      {step === 'email' && (
        <form onSubmit={findAccount} className="space-y-4" noValidate>
          <div>
            <label className="field-label">VIT email</label>
            <input className="field" value={email} onChange={(e) => setEmail(e.target.value)} inputMode="email" />
          </div>
          <button type="submit" disabled={busy} className="btn-primary btn-block py-3 text-base">
            {busy ? 'Checking…' : 'Continue'}
          </button>
        </form>
      )}

      {step === 'answers' && (
        <form onSubmit={reset} className="space-y-4" noValidate>
          {questions.map((q, i) => (
            <div key={i}>
              <label className="field-label">{q}</label>
              <input className="field" value={answers[i]}
                onChange={(e) => setAnswers((a) => a.map((v, idx) => (idx === i ? e.target.value : v)))} />
            </div>
          ))}
          <div>
            <label className="field-label">New password</label>
            <input type="password" className="field" value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)} autoComplete="new-password" />
          </div>
          <div>
            <label className="field-label">Confirm new password</label>
            <input type="password" className="field" value={confirm}
              onChange={(e) => setConfirm(e.target.value)} autoComplete="new-password" />
          </div>
          <button type="submit" disabled={busy} className="btn-primary btn-block py-3 text-base">
            {busy ? 'Updating…' : 'Reset password'}
          </button>
        </form>
      )}
    </AuthLayout>
  )
}
