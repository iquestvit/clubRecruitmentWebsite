import { useEffect, useState } from 'react'
import { FlaskConical, Plus, Trash2, CheckCircle2, ExternalLink } from 'lucide-react'
import api from '../../lib/api'
import Spinner from '../../components/ui/Spinner'
import { PageHeader } from '../../components/ui/Page'
import { DOMAINS, domainLabel } from '../../lib/domains'

export default function Recruitment() {
  const [loading, setLoading] = useState(true)
  const [application, setApplication] = useState(null)
  const [submissions, setSubmissions] = useState([])
  const [phase, setPhase] = useState('loading') // loading | error | intro | form | select | test
  const [loadError, setLoadError] = useState('')

  async function refresh() {
    const appRes = await api.get('/api/recruitment/application')
    if (!appRes?.data || typeof appRes.data !== 'object' || !('application' in appRes.data)) {
      throw new Error('Could not load your application status. Please try again.')
    }
    const app = appRes.data.application
    let subs = []
    if (app?.testDomains?.length) {
      const subRes = await api.get('/api/recruitment/submissions').catch(() => ({ data: { submissions: [] } }))
      subs = subRes.data?.submissions || []
    }
    setApplication(app)
    setSubmissions(subs)
    setLoadError('')
    if (!app) setPhase('intro')
    else if (!app.testDomains?.length) setPhase('select')
    else setPhase('test')
  }

  async function load() {
    setLoading(true)
    setLoadError('')
    try {
      await refresh()
    } catch (err) {
      setLoadError(err.message || 'Could not load your application status. Please try again.')
      setPhase('error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  if (loading) return <Spinner full />

  return (
    <div>
      <PageHeader title="Core (Junior Core) recruitment"
        description="Apply, choose your domains, and submit your tasks." />
      {phase === 'error' && (
        <div className="card p-6 text-center">
          <p className="text-base font-medium text-ink">Couldn’t load your application</p>
          <p className="mt-1.5 text-sm text-ink-soft">{loadError}</p>
          <button onClick={load} className="btn-primary mt-5">Retry</button>
        </div>
      )}
      {phase === 'intro' && <Intro onStart={() => setPhase('form')} />}
      {phase === 'form' && <ApplicationForm onDone={refresh} />}
      {phase === 'select' && (
        <DomainSelect application={application} onDone={refresh} />
      )}
      {phase === 'test' && (
        <TestPhase application={application} submissions={submissions}
          onChangeDomains={() => setPhase('select')} onSubmitted={refresh} />
      )}
    </div>
  )
}

function Intro({ onStart }) {
  return (
    <div className="card-outline p-6 sm:p-8">
      <span className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-ink bg-spark text-ink">
        <FlaskConical size={22} />
      </span>
      <h2 className="mt-4 font-display text-xl font-bold text-ink">Ready to apply?</h2>
      <p className="mt-2 max-w-prose text-sm text-ink-soft">
        You’ll fill a short form (class 10 & 12 marks, skills, and project links), pick the
        domain you want to be core for, then choose up to two domains to attempt tasks in.
      </p>
      <p className="mt-2 max-w-prose text-sm text-ink-soft">
        Even if you’re selected for a different domain, you can still work across domains
        and switch later based on your interest and performance.
      </p>
      <button onClick={onStart} className="btn-primary mt-6">Start application</button>
    </div>
  )
}

const emptyProject = () => ({ title: '', link: '' })

function ApplicationForm({ onDone }) {
  const [form, setForm] = useState({ class10: '', class12: '', skills: '', coreDomain: '' })
  const [projects, setProjects] = useState([emptyProject()])
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  async function submit(e) {
    e.preventDefault()
    setError('')
    if (!form.coreDomain) return setError('Choose the domain you want to be core for.')
    setBusy(true)
    try {
      await api.post('/api/recruitment/application', {
        ...form,
        projects: projects.filter((p) => p.link.trim()),
      })
      await onDone()
    } catch (err) {
      setError(err.message)
    } finally { setBusy(false) }
  }

  return (
    <form onSubmit={submit} className="card p-6 space-y-5">
      {error && <p className="field-error rounded-card bg-brand-soft p-3">{error}</p>}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="field-label">Class 10 marks</label>
          <input className="field" value={form.class10} onChange={set('class10')} placeholder="e.g. 92%" />
        </div>
        <div>
          <label className="field-label">Class 12 marks</label>
          <input className="field" value={form.class12} onChange={set('class12')} placeholder="e.g. 89%" />
        </div>
      </div>
      <div>
        <label className="field-label">Skills</label>
        <textarea className="field" rows={3} value={form.skills} onChange={set('skills')}
          placeholder="Whatever you know - languages, tools, design, writing, event management…" />
      </div>

      <div>
        <label className="field-label">Projects</label>
        <p className="field-hint mb-2">Share a GitHub link, or upload to Google Drive and paste a public link.</p>
        <div className="space-y-2.5">
          {projects.map((p, i) => (
            <div key={i} className="flex flex-col gap-2 sm:flex-row">
              <input className="field sm:w-1/3" placeholder="Title (optional)" value={p.title}
                onChange={(e) => setProjects((ps) => ps.map((x, idx) => idx === i ? { ...x, title: e.target.value } : x))} />
              <input className="field flex-1" placeholder="https://github.com/… or Drive link" value={p.link}
                onChange={(e) => setProjects((ps) => ps.map((x, idx) => idx === i ? { ...x, link: e.target.value } : x))} />
              {projects.length > 1 && (
                <button type="button" className="btn-ghost px-3" aria-label="Remove project"
                  onClick={() => setProjects((ps) => ps.filter((_, idx) => idx !== i))}>
                  <Trash2 size={16} />
                </button>
              )}
            </div>
          ))}
        </div>
        <button type="button" className="btn-ghost mt-2 text-sm" onClick={() => setProjects((ps) => [...ps, emptyProject()])}>
          <Plus size={16} /> Add another
        </button>
      </div>

      <div>
        <label className="field-label">Domain you want to be core for</label>
        <select className="field" value={form.coreDomain} onChange={set('coreDomain')}>
          <option value="">Select a domain</option>
          {DOMAINS.map((d) => <option key={d.key} value={d.key}>{d.label}</option>)}
        </select>
        <p className="field-hint">You can still contribute to and switch domains later based on interest and performance.</p>
      </div>

      <button type="submit" disabled={busy} className="btn-primary btn-block py-3 text-base">
        {busy ? 'Saving…' : 'Save & continue'}
      </button>
    </form>
  )
}

function DomainSelect({ application, onDone }) {
  const [picked, setPicked] = useState(application?.testDomains || [])
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  function toggle(key) {
    setError('')
    setPicked((p) => {
      if (p.includes(key)) return p.filter((k) => k !== key)
      if (p.length >= 2) return p // cap at 2
      return [...p, key]
    })
  }

  async function start() {
    if (picked.length < 1) return setError('Pick at least one domain.')
    setBusy(true); setError('')
    try {
      await api.post('/api/recruitment/test/start', { testDomains: picked })
      await onDone()
    } catch (err) {
      setError(err.message)
    } finally { setBusy(false) }
  }

  return (
    <div className="card p-6">
      <h2 className="font-display text-lg font-bold text-ink">Choose your test domains</h2>
      <p className="mt-1 text-sm text-ink-soft">Select up to two domains. You’ll get the tasks for whatever you pick.</p>
      {error && <p className="field-error mt-3">{error}</p>}
      <div className="mt-4 flex flex-wrap gap-2.5">
        {DOMAINS.map((d) => {
          const on = picked.includes(d.key)
          const disabled = !on && picked.length >= 2
          return (
            <button type="button" key={d.key} onClick={() => toggle(d.key)} disabled={disabled}
              className={`chip ${on ? 'chip-on' : ''} ${disabled ? 'opacity-40' : ''}`} aria-pressed={on}>
              {d.label}
            </button>
          )
        })}
      </div>
      <p className="mt-3 text-xs text-ink-faint">{picked.length}/2 selected</p>
      <button onClick={start} disabled={busy} className="btn-primary mt-5">
        {busy ? 'Starting…' : 'Start the test'}
      </button>
    </div>
  )
}

function TestPhase({ application, submissions, onChangeDomains, onSubmitted }) {
  const [tasks, setTasks] = useState(null)
  const [error, setError] = useState('')

  function loadTasks() {
    setTasks(null)
    setError('')
    api.get('/api/recruitment/tasks')
      .then((res) => setTasks(res.data?.tasks || []))
      .catch((err) => {
        setError(err.message || 'Could not load tasks. Please try again.')
        setTasks([])
      })
  }

  useEffect(() => {
    loadTasks()
  }, [])

  const subByTask = Object.fromEntries(submissions.map((s) => [String(s.task?._id || s.task), s]))

  return (
    <div>
      <div className="card mb-5 flex flex-wrap items-center gap-3 p-4">
        <span className="text-sm text-ink-soft">Your domains:</span>
        {application.testDomains.map((d) => <span key={d} className="badge-red">{domainLabel(d)}</span>)}
        <button onClick={onChangeDomains} className="btn-ghost ml-auto text-xs">Change domains</button>
      </div>

      {tasks === null ? <Spinner full /> : error ? (
        <div className="card p-6 text-center">
          <p className="text-base font-medium text-ink">Couldn’t load tasks</p>
          <p className="mt-1.5 text-sm text-ink-soft">{error}</p>
          <button onClick={loadTasks} className="btn-primary mt-5">Retry</button>
        </div>
      ) : tasks.length === 0 ? (
        <div className="card p-6 text-center">
          <p className="text-base font-medium text-ink">No tasks published yet</p>
          <p className="mt-1.5 text-sm text-ink-soft">
            The team hasn’t posted tasks for your domains yet. Check back soon - you’ll also see a notice.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {tasks.map((task) => (
            <TaskCard key={task._id} task={task} submission={subByTask[String(task._id)]} onSubmitted={onSubmitted} />
          ))}
        </div>
      )}
    </div>
  )
}

function TaskCard({ task, submission, onSubmitted }) {
  const [link, setLink] = useState(submission?.link || '')
  const [note, setNote] = useState(submission?.note || '')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [open, setOpen] = useState(!submission)

  function openEditor() {
    setLink(submission?.link || '')
    setNote(submission?.note || '')
    setError('')
    setOpen(true)
  }

  function closeEditor() {
    setLink(submission?.link || '')
    setNote(submission?.note || '')
    setError('')
    setOpen(false)
  }

  async function submit(e) {
    e.preventDefault()
    setError(''); setBusy(true)
    try {
      await api.post('/api/recruitment/submissions', { taskId: task._id, link: link.trim(), note })
      await onSubmitted()
      setOpen(false)
    } catch (err) {
      setError(err.message)
    } finally { setBusy(false) }
  }

  return (
    <div className="card p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <span className="badge-gray mb-2">{domainLabel(task.domain)}</span>
          <h3 className="font-display text-base font-bold text-ink">{task.title}</h3>
        </div>
        {submission && <span className="badge-green"><CheckCircle2 size={13} className="mr-1" /> Submitted</span>}
      </div>
      {task.description && <p className="mt-2 whitespace-pre-wrap text-sm text-ink-soft">{task.description}</p>}
      {task.deadline && (
        <p className="mt-2 text-xs font-medium text-brand-deep">
          Deadline: {new Date(task.deadline).toLocaleString()}
        </p>
      )}

      {submission && !open ? (
        <div className="mt-4 rounded-card bg-surface-page p-3">
          {submission.link ? (
            <a href={submission.link} target="_blank" rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-deep break-all">
              <ExternalLink size={14} /> {submission.link}
            </a>
          ) : (
            <p className="text-xs text-ink-faint">No link provided</p>
          )}
          {submission.note && <p className="mt-2 whitespace-pre-wrap text-sm text-ink-soft">{submission.note}</p>}
          <button onClick={openEditor} className="btn-ghost mt-2 text-xs">Edit submission</button>
        </div>
      ) : (
        <form onSubmit={submit} className="mt-4 space-y-3 border-t border-line pt-4">
          {error && <p className="field-error">{error}</p>}
          <div>
            <label className="field-label">Submission link (optional)</label>
            <input className="field" value={link} onChange={(e) => setLink(e.target.value)}
              placeholder="GitHub repo or public Google Drive link (optional)" />
          </div>
          <div>
            <label className="field-label">How to run it + description</label>
            <textarea className="field" rows={3} value={note} onChange={(e) => setNote(e.target.value)}
              placeholder="Explain how to run your work and what you built." />
          </div>
          <div className="flex gap-2">
            <button type="submit" disabled={busy} className="btn-primary">
              {busy ? 'Submitting…' : submission ? 'Update' : 'Submit'}
            </button>
            {submission && <button type="button" onClick={closeEditor} className="btn-ghost">Cancel</button>}
          </div>
        </form>
      )}
    </div>
  )
}
