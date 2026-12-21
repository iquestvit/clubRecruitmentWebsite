import { useEffect, useState } from 'react'
import { FileText, Download, ExternalLink } from 'lucide-react'
import api from '../../lib/api'
import Spinner from '../../components/ui/Spinner'
import { PageHeader, SectionPlaceholder } from '../../components/ui/Page'
import { DOMAINS, domainLabel } from '../../lib/domains'

export default function Submissions() {
  const [submissions, setSubmissions] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('')
  const [error, setError] = useState('')
  const [exporting, setExporting] = useState(false)

  const load = (domain = '') => {
    setError('')
    return api.get('/api/admin/submissions', { params: domain ? { domain } : {} })
      .then((res) => setSubmissions(res.data.submissions || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  function applyFilter(domain) {
    setFilter(domain); setLoading(true); load(domain)
  }

  async function exportXlsx() {
    setExporting(true); setError('')
    try {
      const res = await api.get('/api/admin/export', { responseType: 'blob' })
      const url = URL.createObjectURL(res.data)
      const a = document.createElement('a')
      a.href = url
      a.download = `innovators-quest-${new Date().toISOString().slice(0, 10)}.xlsx`
      document.body.appendChild(a); a.click(); a.remove()
      URL.revokeObjectURL(url)
    } catch (err) {
      let msg = err.message
      if (err.data instanceof Blob) {
        try {
          const parsed = JSON.parse(await err.data.text())
          if (parsed?.message) msg = parsed.message
        } catch { /* ignore non-JSON blob */ }
      }
      setError('Could not export. ' + msg)
    } finally { setExporting(false) }
  }

  // Group by domain for display
  const groups = submissions.reduce((acc, s) => {
    (acc[s.domain] ||= []).push(s)
    return acc
  }, {})

  return (
    <div>
      <PageHeader title="Submissions"
        description="Candidate submissions, grouped by domain. Score them and export to Excel."
        action={<button onClick={exportXlsx} disabled={exporting} className="btn-primary"><Download size={16} /> {exporting ? 'Exporting…' : 'Export .xlsx'}</button>}
      />
      {error && <p className="field-error mb-4 rounded-card bg-brand-soft p-3">{error}</p>}

      <div className="mb-4 flex flex-wrap gap-2">
        <button onClick={() => applyFilter('')} className={`chip ${filter === '' ? 'chip-on' : ''}`}>All domains</button>
        {DOMAINS.map((d) => (
          <button key={d.key} onClick={() => applyFilter(d.key)} className={`chip ${filter === d.key ? 'chip-on' : ''}`}>{d.label}</button>
        ))}
      </div>

      {loading ? <Spinner full /> : submissions.length === 0 ? (
        <SectionPlaceholder icon={FileText} title="No submissions yet"
          description="Once students submit their tasks, they’ll appear here sorted by domain." />
      ) : (
        <div className="space-y-8">
          {Object.keys(groups).sort().map((domain) => (
            <section key={domain}>
              <h2 className="mb-3 flex items-center gap-2 font-display text-lg font-bold text-ink">
                {domainLabel(domain)}
                <span className="badge-gray">{groups[domain].length}</span>
              </h2>
              <div className="space-y-3">
                {groups[domain].map((s) => <SubmissionCard key={s._id} submission={s} onScored={(u) => setSubmissions((list) => list.map((x) => x._id === u._id ? { ...x, ...u } : x))} />)}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  )
}

function SubmissionCard({ submission, onScored }) {
  const [score, setScore] = useState(submission.score ?? '')
  const [feedback, setFeedback] = useState(submission.feedback || '')
  const [busy, setBusy] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')

  async function save() {
    setBusy(true); setSaved(false); setError('')
    try {
      const res = await api.patch(`/api/admin/submissions/${submission._id}`, { score, feedback })
      onScored(res.data.submission)
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    } catch (err) {
      setError(err.message)
    } finally { setBusy(false) }
  }

  return (
    <div className="card p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="font-semibold text-ink">{submission.student?.name}</p>
          <p className="text-sm text-ink-soft">{submission.student?.email}</p>
          <p className="mt-1 text-xs text-ink-faint">Task: {submission.task?.title}</p>
        </div>
        {submission.status === 'reviewed' ? <span className="badge-green">Reviewed</span> : <span className="badge-amber">New</span>}
      </div>

      {submission.link ? (
        <a href={submission.link} target="_blank" rel="noreferrer"
          className="mt-3 inline-flex items-center gap-1.5 break-all text-sm font-semibold text-brand-deep">
          <ExternalLink size={14} /> {submission.link}
        </a>
      ) : (
        <p className="mt-3 text-xs text-ink-faint">No link provided</p>
      )}
      {submission.note && <p className="mt-2 whitespace-pre-wrap rounded-card bg-surface-page p-3 text-sm text-ink-soft">{submission.note}</p>}
      {error && <p className="field-error mt-3">{error}</p>}

      <div className="mt-4 grid gap-3 border-t border-line pt-4 sm:grid-cols-[120px_1fr_auto] sm:items-end">
        <div>
          <label className="field-label">Score</label>
          <input type="number" min="0" className="field" value={score} onChange={(e) => setScore(e.target.value)} placeholder="-" />
        </div>
        <div>
          <label className="field-label">Feedback</label>
          <input className="field" value={feedback} onChange={(e) => setFeedback(e.target.value)} placeholder="Optional note" />
        </div>
        <button onClick={save} disabled={busy} className="btn-secondary">{busy ? 'Saving…' : saved ? 'Saved ✓' : 'Save'}</button>
      </div>
    </div>
  )
}
