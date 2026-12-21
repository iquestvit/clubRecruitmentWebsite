import { useEffect, useState } from 'react'
import { MessagesSquare, Send } from 'lucide-react'
import api from '../../lib/api'
import Spinner from '../../components/ui/Spinner'
import { PageHeader, SectionPlaceholder } from '../../components/ui/Page'

export default function Board() {
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [body, setBody] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const load = () => {
    setLoadError('')
    return api.get('/api/messages')
      .then((res) => setMessages(res.data?.messages || []))
      .catch((err) => setLoadError(err.message || 'Could not load messages.'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  async function post(e) {
    e.preventDefault()
    if (!body.trim()) return
    setBusy(true); setError('')
    try {
      await api.post('/api/messages', { body })
      setBody('')
      await load()
    } catch (err) {
      setError(err.message)
    } finally { setBusy(false) }
  }

  return (
    <div>
      <PageHeader title="Message board"
        description="Read announcements from the team and ask your doubts here." />

      <form onSubmit={post} className="card-outline mb-6 p-4">
        <label className="field-label">Ask a doubt</label>
        {error && <p className="field-error mb-2">{error}</p>}
        <textarea className="field" rows={3} value={body} maxLength={1000}
          onChange={(e) => setBody(e.target.value)} placeholder="Type your question for the recruitment team…" />
        <div className="mt-3 flex justify-end">
          <button type="submit" disabled={busy || !body.trim()} className="btn-primary">
            <Send size={16} /> {busy ? 'Posting…' : 'Post'}
          </button>
        </div>
      </form>

      {loading ? <Spinner full /> : loadError ? (
        <div className="card p-6 text-center">
          <p className="text-base font-medium text-ink">Couldn’t load messages</p>
          <p className="mt-1.5 text-sm text-ink-soft">{loadError}</p>
          <button onClick={() => { setLoading(true); load() }} className="btn-primary mt-5">Retry</button>
        </div>
      ) : messages.length === 0 ? (
        <SectionPlaceholder icon={MessagesSquare} title="No messages yet"
          description="Be the first to post - or wait for an announcement from the team." />
      ) : (
        <ul className="space-y-3">
          {messages.map((m) => (
            <li key={m._id} className={`card p-4 ${m.kind === 'announcement' ? 'border-l-4 border-l-brand' : ''}`}>
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-ink">{m.authorName || 'Someone'}</span>
                {m.authorRole === 'admin'
                  ? <span className="badge-red">Team</span>
                  : <span className="badge-gray">Student</span>}
                <span className="ml-auto text-xs text-ink-faint">{new Date(m.createdAt).toLocaleString()}</span>
              </div>
              <p className="mt-2 whitespace-pre-wrap text-sm text-ink">{m.body}</p>
              {m.answer && (
                <div className="mt-3 rounded-card bg-brand-soft p-3">
                  <p className="text-xs font-bold uppercase tracking-wide text-brand-deep">Reply from the team</p>
                  <p className="mt-1 whitespace-pre-wrap text-sm text-ink">{m.answer}</p>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
