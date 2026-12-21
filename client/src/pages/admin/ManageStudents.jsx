import { useEffect, useState } from 'react'
import { Users, Search, UserPlus, Pencil, Trash2, X, Eye } from 'lucide-react'
import api from '../../lib/api'
import Spinner from '../../components/ui/Spinner'
import StudentDetails from '../../components/admin/StudentDetails'
import { PageHeader, SectionPlaceholder } from '../../components/ui/Page'

export default function ManageStudents() {
  const [students, setStudents] = useState([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [q, setQ] = useState('')
  const [activeQ, setActiveQ] = useState('')
  const [adding, setAdding] = useState(false)
  const [editing, setEditing] = useState(null) // student object
  const [viewing, setViewing] = useState(null) // student id whose full profile is open
  const [error, setError] = useState('')

  const PAGE_SIZE = 100

  const load = (query = '', targetPage = 1) => {
    setError('')
    setLoading(true)
    return api.get('/api/admin/students', { params: { q: query, page: targetPage, limit: PAGE_SIZE } })
      .then((res) => {
        setStudents(res.data.students || [])
        setTotal(res.data.total ?? (res.data.students || []).length)
        setPage(res.data.page || targetPage)
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  function onSearch(e) {
    e.preventDefault()
    setActiveQ(q)
    load(q, 1)
  }

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))

  async function remove(id) {
    if (!window.confirm('Delete this student and all their recruitment data? This cannot be undone.')) return
    setError('')
    try {
      await api.delete(`/api/admin/students/${id}`)
      setStudents((s) => s.filter((x) => x.id !== id))
      setTotal((t) => Math.max(0, t - 1))
    } catch (err) { setError(err.message) }
  }

  return (
    <div>
      <PageHeader title="Students"
        description="Add, edit credentials, or remove students."
        action={<button onClick={() => { setAdding(true); setEditing(null) }} className="btn-primary"><UserPlus size={16} /> Add student</button>}
      />

      {error && <p className="field-error mb-4 rounded-card bg-brand-soft p-3">{error}</p>}

      {adding && <StudentForm onClose={() => setAdding(false)} onSaved={(s) => { setStudents((list) => [s, ...list]); setTotal((t) => t + 1); setAdding(false) }} />}
      {editing && <StudentForm student={editing} onClose={() => setEditing(null)}
        onSaved={(s) => { setStudents((list) => list.map((x) => x.id === s.id ? s : x)); setEditing(null) }} />}

      {viewing && <StudentDetails studentId={viewing} onClose={() => setViewing(null)} />}

      <form onSubmit={onSearch} className="mb-4 flex gap-2">
        <div className="relative flex-1">
          <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-faint" />
          <input className="field pl-10" value={q} onChange={(e) => setQ(e.target.value)}
            placeholder="Search by name, email, or branch" />
        </div>
        <button type="submit" className="btn-secondary">Search</button>
      </form>

      {loading ? <Spinner full /> : students.length === 0 ? (
        <SectionPlaceholder icon={Users} title="No students found"
          description="Add a student manually, or wait for registrations to come in." />
      ) : (
        <div className="card overflow-hidden">
          <div className="hidden grid-cols-[1.4fr_1.6fr_0.8fr_0.6fr_auto] gap-3 border-b border-line px-4 py-3 text-xs font-semibold uppercase tracking-wide text-ink-faint sm:grid">
            <span>Name</span><span>VIT email</span><span>Branch</span><span>Year</span><span></span>
          </div>
          <ul className="divide-y divide-line">
            {students.map((s) => (
              <li key={s.id} className="grid grid-cols-1 gap-1 px-4 py-3 sm:grid-cols-[1.4fr_1.6fr_0.8fr_0.6fr_7rem] sm:items-center sm:gap-3">
                <span className="font-semibold text-ink">{s.name}</span>
                <span className="break-all text-sm text-ink-soft">{s.email}</span>
                <span className="text-sm text-ink-soft">{s.branch || '-'}</span>
                <span className="text-sm text-ink-soft">{s.year || '-'}</span>
                <span className="mt-2 flex gap-1 sm:mt-0 sm:justify-end">
                  <button onClick={() => setViewing(s.id)} className="btn-ghost px-2.5 py-1.5" aria-label="View full details" title="View full details"><Eye size={15} /></button>
                  <button onClick={() => { setEditing(s); setAdding(false) }} className="btn-ghost px-2.5 py-1.5" aria-label="Edit"><Pencil size={15} /></button>
                  <button onClick={() => remove(s.id)} className="btn-ghost px-2.5 py-1.5 text-brand-deep" aria-label="Delete"><Trash2 size={15} /></button>
                </span>
              </li>
            ))}
          </ul>
          {totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-line px-4 py-3 text-sm text-ink-soft">
              <span>Showing page {page} of {totalPages} ({total} total)</span>
              <div className="flex gap-2">
                <button type="button" disabled={page <= 1} onClick={() => load(activeQ, page - 1)} className="btn-secondary px-3 py-1.5 text-xs">Previous</button>
                <button type="button" disabled={page >= totalPages} onClick={() => load(activeQ, page + 1)} className="btn-secondary px-3 py-1.5 text-xs">Next</button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function StudentForm({ student, onClose, onSaved }) {
  const editing = !!student
  const [form, setForm] = useState({
    name: student?.name || '', email: student?.email || '',
    branch: student?.branch || '', year: student?.year || '',
    phone: student?.phone || '', password: '',
  })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  async function submit(e) {
    e.preventDefault()
    setError(''); setBusy(true)
    try {
      const payload = { ...form }
      if (editing && !payload.password) delete payload.password
      const res = editing
        ? await api.patch(`/api/admin/students/${student.id}`, payload)
        : await api.post('/api/admin/students', payload)
      onSaved(res.data.student)
    } catch (err) {
      setError(err.message)
    } finally { setBusy(false) }
  }

  return (
    <div className="card-outline mb-5 p-5">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="font-display text-base font-bold text-ink">{editing ? 'Edit student' : 'Add student'}</h3>
        <button onClick={onClose} className="btn-ghost h-8 w-8 rounded-full p-0" aria-label="Close"><X size={18} /></button>
      </div>
      {error && <p className="field-error mb-3">{error}</p>}
      <form onSubmit={submit} className="grid gap-3 sm:grid-cols-2">
        <div><label className="field-label">Full name</label><input className="field" value={form.name} onChange={set('name')} /></div>
        <div><label className="field-label">VIT email</label><input className="field" value={form.email} onChange={set('email')} inputMode="email" /></div>
        <div><label className="field-label">Branch</label><input className="field" value={form.branch} onChange={set('branch')} /></div>
        <div><label className="field-label">Year</label><input className="field" value={form.year} onChange={set('year')} /></div>
        <div><label className="field-label">Phone</label><input className="field" value={form.phone} onChange={set('phone')} inputMode="tel" /></div>
        <div>
          <label className="field-label">{editing ? 'New password (optional)' : 'Password'}</label>
          <input type="password" className="field" value={form.password} onChange={set('password')}
            placeholder={editing ? 'Leave blank to keep current' : 'At least 8 characters'} autoComplete="new-password" />
        </div>
        <div className="sm:col-span-2 flex gap-2">
          <button type="submit" disabled={busy} className="btn-primary">{busy ? 'Saving…' : editing ? 'Save changes' : 'Add student'}</button>
          <button type="button" onClick={onClose} className="btn-ghost">Cancel</button>
        </div>
      </form>
    </div>
  )
}
