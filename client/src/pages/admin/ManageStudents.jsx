import { useEffect, useState } from 'react'
<<<<<<< HEAD
import { Users, Search, UserPlus, Pencil, Trash2, X, Eye } from 'lucide-react'
import api from '../../lib/api'
import Spinner from '../../components/ui/Spinner'
import StudentDetails from '../../components/admin/StudentDetails'
=======
import { Users, Search, UserPlus, Pencil, Trash2, X } from 'lucide-react'
import api from '../../lib/api'
import Spinner from '../../components/ui/Spinner'
>>>>>>> b4579973fd31eedb4c204dd72677d5114a638118
import { PageHeader, SectionPlaceholder } from '../../components/ui/Page'

export default function ManageStudents() {
  const [students, setStudents] = useState([])
  const [loading, setLoading] = useState(true)
  const [q, setQ] = useState('')
  const [adding, setAdding] = useState(false)
  const [editing, setEditing] = useState(null) // student object
<<<<<<< HEAD
  const [viewing, setViewing] = useState(null) // student id whose full profile is open
=======
>>>>>>> b4579973fd31eedb4c204dd72677d5114a638118
  const [error, setError] = useState('')

  const load = (query = '') =>
    api.get('/api/admin/students', { params: { q: query, limit: 100 } })
      .then((res) => setStudents(res.data.students || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))

  useEffect(() => { load() }, [])

  function onSearch(e) {
    e.preventDefault()
    setLoading(true)
    load(q)
  }

  async function remove(id) {
    if (!window.confirm('Delete this student and all their recruitment data? This cannot be undone.')) return
    try {
      await api.delete(`/api/admin/students/${id}`)
      setStudents((s) => s.filter((x) => x.id !== id))
    } catch (err) { setError(err.message) }
  }

  return (
    <div>
      <PageHeader title="Students"
        description="Add, edit credentials, or remove students."
        action={<button onClick={() => { setAdding(true); setEditing(null) }} className="btn-primary"><UserPlus size={16} /> Add student</button>}
      />

      {error && <p className="field-error mb-4 rounded-card bg-brand-soft p-3">{error}</p>}

      {adding && <StudentForm onClose={() => setAdding(false)} onSaved={(s) => { setStudents((list) => [s, ...list]); setAdding(false) }} />}
      {editing && <StudentForm student={editing} onClose={() => setEditing(null)}
        onSaved={(s) => { setStudents((list) => list.map((x) => x.id === s.id ? s : x)); setEditing(null) }} />}

<<<<<<< HEAD
      {viewing && <StudentDetails studentId={viewing} onClose={() => setViewing(null)} />}

=======
>>>>>>> b4579973fd31eedb4c204dd72677d5114a638118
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
<<<<<<< HEAD
              <li key={s.id} className="grid grid-cols-1 gap-1 px-4 py-3 sm:grid-cols-[1.4fr_1.6fr_0.8fr_0.6fr_7rem] sm:items-center sm:gap-3">
=======
              <li key={s.id} className="grid grid-cols-1 gap-1 px-4 py-3 sm:grid-cols-[1.4fr_1.6fr_0.8fr_0.6fr_auto] sm:items-center sm:gap-3">
>>>>>>> b4579973fd31eedb4c204dd72677d5114a638118
                <span className="font-semibold text-ink">{s.name}</span>
                <span className="break-all text-sm text-ink-soft">{s.email}</span>
                <span className="text-sm text-ink-soft">{s.branch || '-'}</span>
                <span className="text-sm text-ink-soft">{s.year || '-'}</span>
                <span className="mt-2 flex gap-1 sm:mt-0 sm:justify-end">
<<<<<<< HEAD
                  <button onClick={() => setViewing(s.id)} className="btn-ghost px-2.5 py-1.5" aria-label="View full details" title="View full details"><Eye size={15} /></button>
=======
>>>>>>> b4579973fd31eedb4c204dd72677d5114a638118
                  <button onClick={() => { setEditing(s); setAdding(false) }} className="btn-ghost px-2.5 py-1.5" aria-label="Edit"><Pencil size={15} /></button>
                  <button onClick={() => remove(s.id)} className="btn-ghost px-2.5 py-1.5 text-brand-deep" aria-label="Delete"><Trash2 size={15} /></button>
                </span>
              </li>
            ))}
          </ul>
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
