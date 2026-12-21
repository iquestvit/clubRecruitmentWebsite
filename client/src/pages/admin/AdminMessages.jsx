import { useEffect, useState } from 'react'
import { Inbox, Send, Trash2 } from 'lucide-react'
import api from '../../lib/api'
import Spinner from '../../components/ui/Spinner'
import { PageHeader, SectionPlaceholder } from '../../components/ui/Page'

export default function AdminMessages() {
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(true)
  const [announcement, setAnnouncement] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const load = () =>
    api.get('/api/messages')
      .then((res) => setMessages(res.data.messages || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))

  useEffect(() => { load() }, [])

  async function postAnnouncement(e) {
    e.preventDefault()
    if (!announcement.trim()) return
    setBusy(true); setError('')
    try {
      await api.post('/api/messages', { body: announcement })
      setAnnouncement('')
      await load()
    } catch (err) { setError(err.message) } finally { setBusy(false) }
  }

  async function remove(id) {
    if (!window.confirm('Delete this message?')) return
    try {
      await api.delete(`/api/admin/messages/${id}`)
      setMessages((m) => m.filter((x) => x._id !== id))
    } catch (err) { setError(err.message) }
  }

  return (
    <div>
      <PageHeader title="Message board" description="Post announcements and answer student doubts." />
      {error && <p className="field-error mb-4 rounded-card bg-brand-soft p-3">{error}</p>}

      <form onSubmit={postAnnouncement} className="card-outline mb-6 p-5">
        <label className="field-label">Post an announcement</label>
        <textarea className="field" rows={3} value={announcement} maxLength={1000}
          onChange={(e) => setAnnouncement(e.target.value)} placeholder="Everyone will see this on the board." />
        <div className="mt-3 flex justify-end">
          <button type="submit" disabled={busy || !announcement.trim()} className="btn-primary"><Send size={16} /> {busy ? 'Posting…' : 'Post'}</button>
        </div>
      </form>

      {loading ? <Spinner full /> : messages.length === 0 ? (
        <SectionPlaceholder icon={Inbox} title="No messages yet" description="Announcements and student doubts will show up here." />
      ) : (
        <ul className="space-y-3">
          {messages.map((m) => (
            <MessageItem key={m._id} message={m} onAnswered={(u) => setMessages((list) => list.map((x) => x._id === u._id ? u : x))} onDelete={() => remove(m._id)} />
          ))}
        </ul>
      )}
    </div>
  )
}

function MessageItem({ message, onAnswered, onDelete }) {
  const [answer, setAnswer] = useState(message.answer || '')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [open, setOpen] = useState(false)

  function openEditor() {
    setAnswer(message.answer || '')
    setError('')
    setOpen(true)
  }

  async function save() {
    if (!answer.trim()) return setError('Write an answer first.')
    setBusy(true); setError('')
    try {
      const res = await api.patch(`/api/admin/messages/${message._id}`, { answer })
      onAnswered(res.data.message)
      setOpen(false)
    } catch (err) {
      setError(err.message)
    } finally { setBusy(false) }
  }

  return (
    <li className={`card p-4 ${message.kind === 'announcement' ? 'border-l-4 border-l-brand' : ''}`}>
      <div className="flex items-center gap-2">
        <span className="text-sm font-semibold text-ink">{message.authorName || 'Someone'}</span>
        {message.authorRole === 'admin' ? <span className="badge-red">Team</span> : <span className="badge-gray">Student</span>}
        <span className="ml-auto text-xs text-ink-faint">{new Date(message.createdAt).toLocaleString()}</span>
        <button onClick={onDelete} className="btn-ghost px-2 py-1 text-brand-deep" aria-label="Delete"><Trash2 size={14} /></button>
      </div>
      <p className="mt-2 whitespace-pre-wrap text-sm text-ink">{message.body}</p>

      {message.answer && (
        <div className="mt-3 rounded-card bg-brand-soft p-3">
          <p className="text-xs font-bold uppercase tracking-wide text-brand-deep">Team reply</p>
          <p className="mt-1 whitespace-pre-wrap text-sm text-ink">{message.answer}</p>
        </div>
      )}

      {message.kind === 'question' && (
        open ? (
          <div className="mt-3 space-y-2">
            {error && <p className="field-error">{error}</p>}
            <textarea className="field" rows={2} value={answer} onChange={(e) => setAnswer(e.target.value)} placeholder="Write a reply…" />
            <div className="flex gap-2">
              <button onClick={save} disabled={busy} className="btn-primary">{busy ? 'Saving…' : 'Send reply'}</button>
              <button onClick={() => { setAnswer(message.answer || ''); setError(''); setOpen(false) }} className="btn-ghost">Cancel</button>
            </div>
          </div>
        ) : (
          <button onClick={openEditor} className="btn-ghost mt-2 text-xs">{message.answer ? 'Edit reply' : 'Reply'}</button>
        )
      )}
    </li>
  )
}
