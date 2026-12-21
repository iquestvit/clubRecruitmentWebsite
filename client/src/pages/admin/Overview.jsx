import { useEffect, useState } from 'react'
import { Users, ClipboardList, FileText, Trophy } from 'lucide-react'
import api from '../../lib/api'
import Spinner from '../../components/ui/Spinner'
import { PageHeader } from '../../components/ui/Page'

const CARDS = [
  { key: 'students', label: 'Registered students', icon: Users },
  { key: 'applications', label: 'Applications', icon: ClipboardList },
  { key: 'submissions', label: 'Submissions', icon: FileText },
  { key: 'results', label: 'Results published', icon: Trophy },
]

export default function Overview() {
  const [stats, setStats] = useState(null)
  const [error, setError] = useState('')

  function load() {
    setStats(null)
    setError('')
    api.get('/api/admin/overview')
      .then((res) => setStats(res.data.stats))
      .catch((err) => setError(err.message || 'Could not load overview.'))
  }

  useEffect(() => {
    load()
  }, [])

  if (error) {
    return (
      <div>
        <PageHeader title="Overview" description="A quick snapshot of recruitment." />
        <div className="card p-6 text-center">
          <p className="text-base font-medium text-ink">Couldn’t load overview</p>
          <p className="mt-1.5 text-sm text-ink-soft">{error}</p>
          <button onClick={load} className="btn-primary mt-5">Retry</button>
        </div>
      </div>
    )
  }

  if (!stats) return <Spinner full />

  return (
    <div>
      <PageHeader title="Overview" description="A quick snapshot of recruitment." />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {CARDS.map(({ key, label, icon: Icon }) => (
          <div key={key} className="card p-5">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-soft text-brand">
              <Icon size={20} />
            </span>
            <p className="mt-4 font-display text-3xl font-extrabold text-ink">{stats[key] ?? 0}</p>
            <p className="mt-0.5 text-sm text-ink-soft">{label}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
