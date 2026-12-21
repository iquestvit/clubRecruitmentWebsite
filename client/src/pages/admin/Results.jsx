import { useEffect, useState } from 'react'
import { Trophy } from 'lucide-react'
import api from '../../lib/api'
import Spinner from '../../components/ui/Spinner'
import { PageHeader, SectionPlaceholder } from '../../components/ui/Page'
import { DOMAINS } from '../../lib/domains'

export default function Results() {
  const [students, setStudents] = useState([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [resultMap, setResultMap] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const PAGE_SIZE = 200

  function load(targetPage = 1) {
    setLoading(true)
    setError('')
    Promise.all([
      api.get('/api/admin/students', { params: { page: targetPage, limit: PAGE_SIZE } }),
      api.get('/api/admin/results'),
    ]).then(([sRes, rRes]) => {
      setStudents(sRes.data.students || [])
      setTotal(sRes.data.total ?? (sRes.data.students || []).length)
      setPage(sRes.data.page || targetPage)
      const map = {}
      for (const r of rRes.data.results || []) {
        const id = r.student?._id || r.student
        map[String(id)] = r
      }
      setResultMap(map)
    }).catch((err) => setError(err.message)).finally(() => setLoading(false))
  }

  useEffect(() => {
    load(1)
  }, [])

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))

  if (loading) return <Spinner full />

  return (
    <div>
      <PageHeader title="Results" description="Publish each candidate's outcome. Students see it only once published." />
      {error && <p className="field-error mb-4 rounded-card bg-brand-soft p-3">{error}</p>}
      {students.length === 0 ? (
        <SectionPlaceholder icon={Trophy} title="No students yet" description="Results can be set once students have registered." />
      ) : (
        <div className="space-y-3">
          {students.map((s) => (
            <ResultRow key={s.id} student={s} existing={resultMap[String(s.id)]}
              onSaved={(r) => setResultMap((m) => ({ ...m, [String(s.id)]: r }))} />
          ))}
          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-2 text-sm text-ink-soft">
              <span>Page {page} of {totalPages} ({total} total students)</span>
              <div className="flex gap-2">
                <button type="button" disabled={page <= 1} onClick={() => load(page - 1)} className="btn-secondary px-3 py-1.5 text-xs">Previous</button>
                <button type="button" disabled={page >= totalPages} onClick={() => load(page + 1)} className="btn-secondary px-3 py-1.5 text-xs">Next</button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function ResultRow({ student, existing, onSaved }) {
  const [outcome, setOutcome] = useState(existing?.outcome || '')
  const [domain, setDomain] = useState(existing?.domain || '')
  const [remarks, setRemarks] = useState(existing?.remarks || '')
  const [published, setPublished] = useState(existing?.published || false)
  const [busy, setBusy] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')

  async function save() {
    if (!outcome) return setError('Choose an outcome.')
    setBusy(true); setError(''); setSaved(false)
    try {
      const res = await api.put(`/api/admin/results/${student.id}`, { outcome, domain, remarks, published })
      onSaved(res.data.result)
      setSaved(true); setTimeout(() => setSaved(false), 2000)
    } catch (err) { setError(err.message) } finally { setBusy(false) }
  }

  return (
    <div className="card p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="font-semibold text-ink">{student.name}</p>
          <p className="text-sm text-ink-soft">{student.email}</p>
        </div>
        {existing?.published && <span className="badge-green">Published</span>}
      </div>
      {error && <p className="field-error mt-2">{error}</p>}
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <div>
          <label className="field-label">Outcome</label>
          <select className="field" value={outcome} onChange={(e) => setOutcome(e.target.value)}>
            <option value="">-</option>
            <option value="selected">Selected</option>
            <option value="waitlisted">Waitlisted</option>
            <option value="not-selected">Not selected</option>
          </select>
        </div>
        <div>
          <label className="field-label">Domain (optional)</label>
          <select className="field" value={domain} onChange={(e) => setDomain(e.target.value)}>
            <option value="">-</option>
            {DOMAINS.map((d) => <option key={d.key} value={d.key}>{d.label}</option>)}
          </select>
        </div>
        <div>
          <label className="field-label">Remarks (optional)</label>
          <input className="field" value={remarks} onChange={(e) => setRemarks(e.target.value)} />
        </div>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2.5 text-sm text-ink-soft">
          <input type="checkbox" checked={published} onChange={(e) => setPublished(e.target.checked)} className="h-4 w-4 rounded border-2 border-ink accent-brand" />
          Published (visible to student)
        </label>
        <button onClick={save} disabled={busy} className="btn-secondary ml-auto">{busy ? 'Saving…' : saved ? 'Saved ✓' : 'Save'}</button>
      </div>
    </div>
  )
}
