import { useEffect, useState } from 'react'
import { ClipboardList, Plus, Trash2, Eye, EyeOff, X } from 'lucide-react'
import api from '../../lib/api'
import Spinner from '../../components/ui/Spinner'
import { PageHeader, SectionPlaceholder } from '../../components/ui/Page'
import { DOMAINS, domainLabel } from '../../lib/domains'

export default function Tasks() {
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [filter, setFilter] = useState('')
  const [error, setError] = useState('')

  const load = () =>
    api.get('/api/admin/tasks')
      .then((res) => setTasks(res.data.tasks || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))

  useEffect(() => { load() }, [])

  async function togglePublish(t) {
    setError('')
    try {
      const res = await api.patch(`/api/admin/tasks/${t._id}`, { published: !t.published })
      setTasks((ts) => ts.map((x) => x._id === t._id ? res.data.task : x))
    } catch (err) { setError(err.message) }
  }
  async function remove(id) {
    if (!window.confirm('Delete this task and its submissions?')) return
    setError('')
    try {
      await api.delete(`/api/admin/tasks/${id}`)
      setTasks((ts) => ts.filter((x) => x._id !== id))
    } catch (err) { setError(err.message) }
  }

  const shown = filter ? tasks.filter((t) => t.domain === filter) : tasks

  return (
    <div>
      <PageHeader title="Tasks & questions"
        description="Post task-based questions for each domain. Students see published tasks for the domains they choose."
        action={<button onClick={() => setShowForm((s) => !s)} className="btn-primary"><Plus size={16} /> New task</button>}
      />
      {error && <p className="field-error mb-4 rounded-card bg-brand-soft p-3">{error}</p>}
      {showForm && <TaskForm onClose={() => setShowForm(false)} onSaved={(t) => { setTasks((ts) => [t, ...ts]); setShowForm(false) }} />}

      <div className="mb-4 flex flex-wrap gap-2">
        <button onClick={() => setFilter('')} className={`chip ${filter === '' ? 'chip-on' : ''}`}>All</button>
        {DOMAINS.map((d) => (
          <button key={d.key} onClick={() => setFilter(d.key)} className={`chip ${filter === d.key ? 'chip-on' : ''}`}>{d.label}</button>
        ))}
      </div>

      {loading ? <Spinner full /> : shown.length === 0 ? (
        <SectionPlaceholder icon={ClipboardList} title="No tasks yet"
          description="Create your first task and publish it so students can attempt it." />
      ) : (
        <div className="space-y-3">
          {shown.map((t) => (
            <div key={t._id} className="card p-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="badge-gray">{domainLabel(t.domain)}</span>
                    {t.published ? <span className="badge-green">Published</span> : <span className="badge-amber">Draft</span>}
                  </div>
                  <h3 className="mt-2 font-display text-base font-bold text-ink">{t.title}</h3>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => togglePublish(t)} className="btn-ghost px-2.5 py-1.5" aria-label="Toggle publish">
                    {t.published ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                  <button onClick={() => remove(t._id)} className="btn-ghost px-2.5 py-1.5 text-brand-deep" aria-label="Delete"><Trash2 size={15} /></button>
                </div>
              </div>
              {t.description && <p className="mt-2 whitespace-pre-wrap text-sm text-ink-soft">{t.description}</p>}
              {t.deadline && <p className="mt-2 text-xs font-medium text-brand-deep">Deadline: {new Date(t.deadline).toLocaleString()}</p>}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function TaskForm({ onClose, onSaved }) {
  const [form, setForm] = useState({ title: '', description: '', domain: '', deadline: '', published: true })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }))

  async function submit(e) {
    e.preventDefault()
    setError('')
    if (!form.title.trim()) return setError('Give the task a title.')
    if (!form.domain) return setError('Choose a domain.')
    setBusy(true)
    try {
      const payload = { ...form, deadline: form.deadline || undefined }
      const res = await api.post('/api/admin/tasks', payload)
      onSaved(res.data.task)
    } catch (err) { setError(err.message) } finally { setBusy(false) }
  }

  return (
    <div className="card-outline mb-5 p-5">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="font-display text-base font-bold text-ink">New task</h3>
        <button onClick={onClose} className="btn-ghost h-8 w-8 rounded-full p-0" aria-label="Close"><X size={18} /></button>
      </div>
      {error && <p className="field-error mb-3">{error}</p>}
      <form onSubmit={submit} className="space-y-3">
        <div><label className="field-label">Title</label><input className="field" value={form.title} onChange={set('title')} /></div>
        <div><label className="field-label">Description / question</label>
          <textarea className="field" rows={4} value={form.description} onChange={set('description')}
            placeholder="Describe the task. Students submit a GitHub / Drive link and explain how to run it." />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div><label className="field-label">Domain</label>
            <select className="field" value={form.domain} onChange={set('domain')}>
              <option value="">Select</option>
              {DOMAINS.map((d) => <option key={d.key} value={d.key}>{d.label}</option>)}
            </select>
          </div>
          <div><label className="field-label">Deadline (optional)</label>
            <input type="datetime-local" className="field" value={form.deadline} onChange={set('deadline')} />
          </div>
        </div>
        <label className="flex items-center gap-2.5 text-sm text-ink-soft">
          <input type="checkbox" checked={form.published} onChange={set('published')} className="h-4 w-4 rounded border-2 border-ink accent-brand" />
          Publish now (visible to students immediately)
        </label>
        <div className="flex gap-2">
          <button type="submit" disabled={busy} className="btn-primary">{busy ? 'Saving…' : 'Create task'}</button>
          <button type="button" onClick={onClose} className="btn-ghost">Cancel</button>
        </div>
      </form>
    </div>
  )
}
