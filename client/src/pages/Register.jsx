import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import AuthLayout from '../components/layout/AuthLayout'
import { DOMAINS, domainLabel } from '../lib/domains'

const SECURITY_QUESTIONS = [
  'What was the name of your first school?',
  "What is your mother's maiden name?",
  'What was the name of your first pet?',
  'What city were you born in?',
  'What is your favourite teacher’s name?',
  'What was your childhood nickname?',
]

const YEARS = ['1', '2', '3', '4', '5']
const SEMS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10']

const initial = {
  name: '', email: '', personalEmail: '', phone: '', whatsapp: '', instagram: '',
  year: '', semester: '', branch: '', cgpa: '', cgpaIsSem1: false,
  interests: [], password: '', confirmPassword: '',
  q1: SECURITY_QUESTIONS[0], a1: '', q2: SECURITY_QUESTIONS[1], a2: '',
}

const isEmail = (s) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(s || '').trim())

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState(initial)
  const [step, setStep] = useState('form') // 'form' | 'preview'
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [busy, setBusy] = useState(false)

  const set = (k) => (e) => {
    const v = e.target.type === 'checkbox' ? e.target.checked : e.target.value
    setForm((f) => ({ ...f, [k]: v }))
  }
  const toggleInterest = (key) =>
    setForm((f) => ({
      ...f,
      interests: f.interests.includes(key)
        ? f.interests.filter((i) => i !== key)
        : [...f.interests, key],
    }))

  function validate() {
    const e = {}
    if (!form.name.trim()) e.name = 'Enter your full name.'
    if (!isEmail(form.email)) e.email = 'Enter a valid VIT email.'
    if (form.personalEmail.trim() && !isEmail(form.personalEmail)) e.personalEmail = 'Enter a valid email.'
    if (!/^\+?[0-9\s-]{7,15}$/.test(form.phone.trim())) e.phone = 'Enter a valid phone number.'
    if (!form.year) e.year = 'Select your year.'
    if (!form.semester) e.semester = 'Select your semester.'
    if (!form.branch.trim()) e.branch = 'Enter your branch.'
    if (!form.cgpa.trim()) e.cgpa = 'Enter your CGPA / GPA.'
    if (form.interests.length === 0) e.interests = 'Choose at least one interest.'
    if (form.password.length < 8) e.password = 'Use at least 8 characters.'
    if (form.password !== form.confirmPassword) e.confirmPassword = 'Passwords do not match.'
    if (!form.a1.trim()) e.a1 = 'Answer the first question.'
    if (!form.a2.trim()) e.a2 = 'Answer the second question.'
    if (form.q1 === form.q2) e.q2 = 'Choose two different questions.'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  function goPreview(ev) {
    ev.preventDefault()
    setServerError('')
    if (validate()) {
      setStep('preview')
      window.scrollTo({ top: 0 })
    }
  }

  async function submit() {
    setBusy(true)
    setServerError('')
    try {
      await register({
        name: form.name.trim(), email: form.email.trim(), password: form.password,
        confirmPassword: form.confirmPassword,
        personalEmail: form.personalEmail.trim(), phone: form.phone.trim(),
        whatsapp: form.whatsapp.trim(), instagram: form.instagram.trim(),
        year: form.year, semester: form.semester, branch: form.branch.trim(),
        cgpa: form.cgpa.trim(), cgpaIsSem1: form.cgpaIsSem1,
        interests: form.interests,
        securityQuestions: [
          { question: form.q1, answer: form.a1.trim() },
          { question: form.q2, answer: form.a2.trim() },
        ],
      })
      navigate('/dashboard', { replace: true })
    } catch (err) {
      setServerError(err.message)
      setStep('form')
    } finally {
      setBusy(false)
    }
  }

  if (step === 'preview') {
    return (
      <AuthLayout title="Check your details" subtitle="Make sure everything is right before you submit." wide
        footer={<Link to="/login" className="font-semibold text-brand-deep">Already have an account? Log in</Link>}>
        {serverError && <p className="field-error mb-4 rounded-card bg-brand-soft p-3">{serverError}</p>}
        <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
          <Row label="Full name" value={form.name} />
          <Row label="VIT email" value={form.email} />
          <Row label="Personal email" value={form.personalEmail || '-'} />
          <Row label="Phone" value={form.phone} />
          <Row label="WhatsApp" value={form.whatsapp || '-'} />
          <Row label="Instagram" value={form.instagram || '-'} />
          <Row label="Year / Semester" value={`${form.year} / ${form.semester}`} />
          <Row label="Branch" value={form.branch} />
          <Row label={form.cgpaIsSem1 ? 'Sem 1 GPA' : 'CGPA'} value={form.cgpa} />
          <Row label="Interests" value={form.interests.map(domainLabel).join(', ')} />
          <Row label="Security question 1" value={form.q1} />
          <Row label="Security question 2" value={form.q2} />
        </dl>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row-reverse">
          <button onClick={submit} disabled={busy} className="btn-primary btn-block sm:flex-1">
            {busy ? 'Creating account…' : 'Confirm & submit'}
          </button>
          <button onClick={() => setStep('form')} disabled={busy} className="btn-secondary btn-block sm:flex-1">
            Edit details
          </button>
        </div>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout title="Create your account" subtitle="Register to apply for Innovators Quest." wide
      footer={<Link to="/login" className="font-semibold text-brand-deep">Already have an account? Log in</Link>}>
      {serverError && <p className="field-error mb-4 rounded-card bg-brand-soft p-3">{serverError}</p>}
      <form onSubmit={goPreview} className="space-y-6" noValidate>
        <fieldset className="space-y-4">
          <legend className="font-display text-sm font-bold text-ink-soft">About you</legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Full name" err={errors.name}>
              <input className="field" value={form.name} onChange={set('name')} autoComplete="name" />
            </Field>
            <Field label="VIT email (username)" err={errors.email} hint="e.g. name.year@vitstudent.ac.in">
              <input className="field" value={form.email} onChange={set('email')} inputMode="email" autoComplete="email" />
            </Field>
            <Field label="Personal email (optional)" err={errors.personalEmail}>
              <input className="field" value={form.personalEmail} onChange={set('personalEmail')} inputMode="email" />
            </Field>
            <Field label="Phone number" err={errors.phone}>
              <input className="field" value={form.phone} onChange={set('phone')} inputMode="tel" />
            </Field>
            <Field label="WhatsApp number (optional)">
              <input className="field" value={form.whatsapp} onChange={set('whatsapp')} inputMode="tel" />
            </Field>
            <Field label="Instagram ID (optional)">
              <input className="field" value={form.instagram} onChange={set('instagram')} placeholder="@username" />
            </Field>
          </div>
        </fieldset>

        <fieldset className="space-y-4">
          <legend className="font-display text-sm font-bold text-ink-soft">Academics</legend>
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Year" err={errors.year}>
              <select className="field" value={form.year} onChange={set('year')}>
                <option value="">Select</option>
                {YEARS.map((y) => <option key={y} value={y}>{y}</option>)}
              </select>
            </Field>
            <Field label="Semester" err={errors.semester}>
              <select className="field" value={form.semester} onChange={set('semester')}>
                <option value="">Select</option>
                {SEMS.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </Field>
            <Field label="Branch" err={errors.branch}>
              <input className="field" value={form.branch} onChange={set('branch')} placeholder="e.g. BCA, CSE" />
            </Field>
          </div>
          <Field label={form.cgpaIsSem1 ? 'Sem 1 GPA' : 'Current CGPA'} err={errors.cgpa}>
            <input className="field" value={form.cgpa} onChange={set('cgpa')} inputMode="decimal" placeholder="e.g. 9.12" />
          </Field>
          <label className="flex items-center gap-2.5 text-sm text-ink-soft">
            <input type="checkbox" checked={form.cgpaIsSem1} onChange={set('cgpaIsSem1')}
              className="h-4 w-4 rounded border-2 border-ink accent-brand" />
            I’m a first-year - this is my Sem 1 GPA (no CGPA yet).
          </label>
        </fieldset>

        <fieldset>
          <legend className="font-display text-sm font-bold text-ink-soft">Interested in</legend>
          <div className="mt-3 flex flex-wrap gap-2.5">
            {DOMAINS.map((d) => (
              <button type="button" key={d.key} onClick={() => toggleInterest(d.key)}
                className={`chip ${form.interests.includes(d.key) ? 'chip-on' : ''}`}
                aria-pressed={form.interests.includes(d.key)}>
                {d.label}
              </button>
            ))}
          </div>
          {errors.interests && <p className="field-error">{errors.interests}</p>}
        </fieldset>

        <fieldset className="space-y-4">
          <legend className="font-display text-sm font-bold text-ink-soft">Password</legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Password" err={errors.password} hint="At least 8 characters.">
              <input type="password" className="field" value={form.password} onChange={set('password')} autoComplete="new-password" />
            </Field>
            <Field label="Confirm password" err={errors.confirmPassword}>
              <input type="password" className="field" value={form.confirmPassword} onChange={set('confirmPassword')} autoComplete="new-password" />
            </Field>
          </div>
        </fieldset>

        <fieldset className="space-y-4">
          <legend className="font-display text-sm font-bold text-ink-soft">Security questions</legend>
          <p className="text-xs text-ink-faint">You’ll answer these to reset your password later, so pick answers you’ll remember.</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Question 1">
              <select className="field" value={form.q1} onChange={set('q1')}>
                {SECURITY_QUESTIONS.map((q) => <option key={q} value={q}>{q}</option>)}
              </select>
            </Field>
            <Field label="Answer 1" err={errors.a1}>
              <input className="field" value={form.a1} onChange={set('a1')} />
            </Field>
            <Field label="Question 2" err={errors.q2}>
              <select className="field" value={form.q2} onChange={set('q2')}>
                {SECURITY_QUESTIONS.map((q) => <option key={q} value={q}>{q}</option>)}
              </select>
            </Field>
            <Field label="Answer 2" err={errors.a2}>
              <input className="field" value={form.a2} onChange={set('a2')} />
            </Field>
          </div>
        </fieldset>

        <button type="submit" className="btn-primary btn-block py-3 text-base">Preview my details</button>
      </form>
    </AuthLayout>
  )
}

function Field({ label, err, hint, children }) {
  return (
    <div>
      <label className="field-label">{label}</label>
      {children}
      {hint && !err && <p className="field-hint">{hint}</p>}
      {err && <p className="field-error">{err}</p>}
    </div>
  )
}
function Row({ label, value }) {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase tracking-wide text-ink-faint">{label}</dt>
      <dd className="mt-0.5 break-words text-sm text-ink">{value}</dd>
    </div>
  )
}
