import { useEffect, useState } from 'react'
import { Trophy } from 'lucide-react'
import api from '../../lib/api'
import Spinner from '../../components/ui/Spinner'
import { PageHeader, SectionPlaceholder } from '../../components/ui/Page'
import { domainLabel } from '../../lib/domains'

const OUTCOME = {
  selected: { badge: 'badge-green', title: 'Congratulations - you’re selected!' },
  waitlisted: { badge: 'badge-amber', title: 'You’re on the waitlist' },
  'not-selected': { badge: 'badge-gray', title: 'Result published' },
}

export default function Result() {
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  function load() {
    setLoading(true)
    setError('')
    api.get('/api/recruitment/result')
      .then((res) => setResult(res.data?.result || null))
      .catch((err) => setError(err.message || 'Could not load your result.'))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    load()
  }, [])

  if (loading) return <Spinner full />

  return (
    <div>
      <PageHeader title="Your result" description="Your recruitment outcome will appear here once published." />
      {error ? (
        <div className="card p-6 text-center">
          <p className="text-base font-medium text-ink">Couldn’t load your result</p>
          <p className="mt-1.5 text-sm text-ink-soft">{error}</p>
          <button onClick={load} className="btn-primary mt-5">Retry</button>
        </div>
      ) : !result ? (
        <SectionPlaceholder icon={Trophy} title="No result yet"
          description="Results are published after the recruitment team reviews submissions. Check back soon." />
      ) : (
        <div className="card-outline p-6">
          <span className={OUTCOME[result.outcome]?.badge || 'badge-gray'}>
            {result.outcome.replace('-', ' ')}
          </span>
          <h2 className="mt-3 font-display text-xl font-bold text-ink">
            {OUTCOME[result.outcome]?.title || 'Result published'}
          </h2>
          {result.domain && (
            <p className="mt-2 text-sm text-ink-soft">Domain: <strong className="text-ink">{domainLabel(result.domain)}</strong></p>
          )}
          {result.remarks && (
            <p className="mt-3 whitespace-pre-wrap rounded-card bg-surface-page p-4 text-sm text-ink-soft">{result.remarks}</p>
          )}
        </div>
      )}
    </div>
  )
}
