import { useEffect, useState } from 'react'
import { X, ExternalLink } from 'lucide-react'
import api from '../../lib/api'
import Spinner from '../ui/Spinner'

// Renders the profile returned by GET /api/admin/students/:id/full.
// The server describes every stored field ({ label, type, value }), so new
// fields show up here without any change to this file.

const fmtDate = (iso) =>
  new Date(iso).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })

function Value({ field }) {
  const { type, value } = field
  if (value === '' || value === undefined || value === null) return <span className="text-ink-faint">-</span>
  if (type === 'url') {
    return (
      <a href={/^https?:\/\//i.test(value) ? value : `https://${value}`} target="_blank" rel="noopener noreferrer"
        className="inline-flex items-start gap-1 break-all font-medium text-brand-deep underline underline-offset-2">
        {value} <ExternalLink size={13} className="mt-1 shrink-0" />
      </a>
    )
  }
  if (type === 'date') return <span>{fmtDate(value)}</span>
  if (type === 'bool') return <span className={value ? 'badge-green' : 'badge-gray'}>{value ? 'Yes' : 'No'}</span>
  if (type === 'list') {
    return value.length
      ? <span className="flex flex-wrap gap-1.5">{value.map((v, i) => <span key={i} className="badge-gray">{v}</span>)}</span>
      : <span className="text-ink-faint">-</span>
  }
  if (type === 'items') {
    return (
      <div className="space-y-2">
        {value.map((fields, i) => (
          <div key={i} className="rounded-card border border-line bg-surface-page p-3">
            <FieldGrid fields={fields} />
          </div>
        ))}
      </div>
    )
  }
  return <span className="whitespace-pre-wrap break-words">{value}</span>
}

function FieldGrid({ fields }) {
  return (
    <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
      {fields.map((f) => (
        <div key={f.key} className={f.type === 'longtext' || f.type === 'items' ? 'sm:col-span-2' : ''}>
          <dt className="text-xs font-semibold uppercase tracking-wide text-ink-faint">{f.label}</dt>
          <dd className="mt-0.5 text-sm text-ink"><Value field={f} /></dd>
        </div>
      ))}
    </dl>
  )
}

function Section({ title, children }) {
  return (
    <section className="card p-4 sm:p-5">
      <h3 className="mb-3 font-display text-base font-bold text-ink">{title}</h3>
      {children}
    </section>
  )
}

export default function StudentDetails({ studentId, onClose }) {
  const [profile, setProfile] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get(`/api/admin/students/${studentId}/full`)
      .then((res) => setProfile(res.data.profile))
      .catch((err) => setError(err.message))
  }, [studentId])

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = '' }
  }, [onClose])

  const rec = profile?.recruitment

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 sm:items-center sm:p-6" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label="Student details" onClick={(e) => e.stopPropagation()}
        className="flex max-h-[92vh] w-full max-w-3xl flex-col rounded-t-card border-2 border-ink bg-surface-page shadow-sticker sm:rounded-card">
        <div className="flex items-center justify-between gap-3 border-b border-line bg-surface px-4 py-3 sm:px-5">
          <h2 className="truncate font-display text-lg font-bold text-ink">{profile ? profile.name : 'Student details'}</h2>
          <button onClick={onClose} className="btn-ghost h-8 w-8 shrink-0 rounded-full p-0" aria-label="Close"><X size={18} /></button>
        </div>

        <div className="space-y-4 overflow-y-auto p-4 sm:p-5">
          {error && <p className="field-error rounded-card bg-brand-soft p-3">{error}</p>}
          {!profile && !error && <div className="flex justify-center py-10"><Spinner /></div>}
          {profile && (
            <>
              <Section title="Personal Information">
                <FieldGrid fields={profile.personal} />
                {profile.securityQuestions.length > 0 && (
                  <div className="mt-4 border-t border-line pt-3">
<<<<<<< HEAD
                    <p className="text-xs font-semibold uppercase tracking-wide text-ink-faint">Security questions and answers</p>
                    <dl className="mt-2 space-y-2 text-sm">
                      {profile.securityQuestions.map((q, i) => (
                        <div key={i} className="rounded-card border border-line bg-surface-page p-3">
                          <dt className="text-ink-soft">{q.question}</dt>
                          <dd className="mt-0.5 font-semibold text-ink">
                            {q.answer ?? <span className="font-normal text-ink-faint">Not available (registered before answers could be viewed)</span>}
                          </dd>
                        </div>
                      ))}
                    </dl>
=======
                    <p className="text-xs font-semibold uppercase tracking-wide text-ink-faint">Security questions</p>
                    <ul className="mt-1 list-inside list-decimal text-sm text-ink">
                      {profile.securityQuestions.map((q, i) => <li key={i}>{q}</li>)}
                    </ul>
                    <p className="field-hint">Answers are stored as one-way hashes, so they cannot be viewed by anyone.</p>
>>>>>>> 04e7ab0933fae41fac135cf3ed94c589352582d2
                  </div>
                )}
              </Section>

              <Section title="Recruitment Information">
                {rec.applied ? <FieldGrid fields={rec.application} /> : <p className="text-sm text-ink-soft">This student has not filled the application form yet.</p>}
                <h4 className="mb-2 mt-5 text-sm font-bold text-ink">Domain-wise submissions</h4>
                {rec.submissionsByDomain.length === 0 ? (
                  <p className="text-sm text-ink-soft">No task submissions yet.</p>
                ) : rec.submissionsByDomain.map((g) => (
                  <div key={g.domain} className="mb-3">
                    <span className="badge-red">{g.label}</span>
                    <div className="mt-2 space-y-2">
                      {g.submissions.map((s) => (
                        <div key={s.id} className="rounded-card border border-line bg-surface-page p-3">
                          <p className="text-sm font-semibold text-ink">{s.task.title}</p>
                          {s.task.description && <p className="mb-2 mt-0.5 whitespace-pre-wrap text-xs text-ink-soft">{s.task.description}</p>}
                          <FieldGrid fields={s.fields} />
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </Section>

              <Section title="Additional Information">
                <FieldGrid fields={profile.additional} />
              </Section>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
