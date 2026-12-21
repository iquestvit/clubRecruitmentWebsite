import { useEffect, useState } from 'react'
import { Send, Trash2 } from 'lucide-react'
import api from '../../lib/api'
import Spinner from '../../components/ui/Spinner'
import { PageHeader, SectionPlaceholder } from '../../components/ui/Page'

export default function AdminNotifications() {
  const [notices, setNotices] = useState([])
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState({ title: '', body: '' })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const load = () =>
    api.get('/api/admin/notifications')
      .then((res) => setNotices(res.data.notifications || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))

  useEffect(() => { load() }, [])

  async function post(e) {
    e.preventDefault()
    if (!form.title.trim()) return setError('Give the notice a title.')
    setBusy(true); setError('')
    try {
      const res = await api.post('/api/admin/notifications', form)
      setNotices((n) => [res.data.notification, ...n])
      setForm({ title: '', body: '' })
    } catch (err) { setError(err.message) } finally { setBusy(false) }
  }

  async function remove(id) {
    if (!window.confirm('Delete this notice?')) return
    setError('')
    try {
      await api.delete(`/api/admin/notifications/${id}`)
      setNotices((n) => n.filter((x) => x._id !== id))
    } catch (err) { setError(err.message) }
  }

  return (
    <div>
      <PageHeader title="Notifications" description="Post notices that every student sees on their dashboard." />
      {error && <p className="field-error mb-4 rounded-card bg-brand-soft p-3">{error}</p>}

      <form onSubmit={post} className="card-outline mb-6 p-5 space-y-3">
        <div><label className="field-label">Title</label>
          <input className="field" value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} placeholder="e.g. Round 1 tasks are live" />
        </div>
        <div><label className="field-label">Details (optional)</label>
          <textarea className="field" rows={3} value={form.body} onChange={(e) => setForm((f) => ({ ...f, body: e.target.value }))} />
        </div>
        <div className="flex justify-end">
          <button type="submit" disabled={busy} className="btn-primary"><Send size={16} /> {busy ? 'Posting…' : 'Post notice'}</button>
        </div>
      </form>

      {loading ? <Spinner full /> : notices.length === 0 ? (
        <SectionPlaceholder icon={Send} title="No notices yet" description="Post your first notice above." />
      ) : (
        <ul className="space-y-3">
          {notices.map((n) => (
            <li key={n._id} className="card flex items-start justify-between gap-3 p-5">
              <div>
                <h3 className="font-display text-base font-bold text-ink">{n.title}</h3>
                {n.body && <p className="mt-1 whitespace-pre-wrap text-sm text-ink-soft">{n.body}</p>}
                <p className="mt-1.5 text-xs text-ink-faint">{new Date(n.createdAt).toLocaleString()}</p>
              </div>
              <button onClick={() => remove(n._id)} className="btn-ghost px-2.5 py-1.5 text-brand-deep" aria-label="Delete"><Trash2 size={15} /></button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
