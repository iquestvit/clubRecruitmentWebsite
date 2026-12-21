import { useEffect, useState } from 'react'
import { Bell } from 'lucide-react'
import api from '../../lib/api'
import Spinner from '../../components/ui/Spinner'
import { PageHeader, SectionPlaceholder } from '../../components/ui/Page'

export default function Notices() {
  const [notices, setNotices] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  function load() {
    setLoading(true)
    setError('')
    api.get('/api/notifications')
      .then((res) => setNotices(res.data?.notifications || []))
      .catch((err) => setError(err.message || 'Could not load notices.'))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    load()
  }, [])

  if (loading) return <Spinner full />

  return (
    <div>
      <PageHeader title="Notices" description="Announcements and updates from the recruitment team." />
      {error ? (
        <div className="card p-6 text-center">
          <p className="text-base font-medium text-ink">Couldn’t load notices</p>
          <p className="mt-1.5 text-sm text-ink-soft">{error}</p>
          <button onClick={load} className="btn-primary mt-5">Retry</button>
        </div>
      ) : notices.length === 0 ? (
        <SectionPlaceholder icon={Bell} title="No notices yet"
          description="When the team posts an update, it’ll show up here." />
      ) : (
        <ul className="space-y-3">
          {notices.map((n) => (
            <li key={n._id} className="card p-5">
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-display text-base font-bold text-ink">{n.title}</h3>
                <span className="shrink-0 text-xs text-ink-faint">
                  {new Date(n.createdAt).toLocaleDateString()}
                </span>
              </div>
              {n.body && <p className="mt-1.5 whitespace-pre-wrap text-sm text-ink-soft">{n.body}</p>}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
