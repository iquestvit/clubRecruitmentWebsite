import { Link } from 'react-router-dom'
import { UserPlus, LogIn, ShieldCheck, ArrowRight, Sparkles } from 'lucide-react'
import Logo from '../components/ui/Logo'
import { DOMAINS } from '../lib/domains'

const STEPS = [
  { n: 1, title: 'Register', body: 'Create your account with your VIT email and set two security questions.' },
  { n: 2, title: 'Apply & take the test', body: 'Fill the short application, pick your domains, and submit your task links.' },
  { n: 3, title: 'Get your result', body: 'Track notices and see your selection outcome right in your dashboard.' },
]

// Radiating "idea" spark - the lightbulb-ray motif from the logo, in spark yellow.
function RayBurst({ className = '' }) {
  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden="true" fill="none">
      {Array.from({ length: 12 }).map((_, i) => {
        const a = (i * 30 * Math.PI) / 180
        const r1 = 46, r2 = 78
        return (
          <line key={i}
            x1={100 + r1 * Math.cos(a)} y1={100 + r1 * Math.sin(a)}
            x2={100 + r2 * Math.cos(a)} y2={100 + r2 * Math.sin(a)}
            stroke="#FFC21F" strokeWidth="7" strokeLinecap="round" />
        )
      })}
    </svg>
  )
}

export default function Landing() {
  return (
    <div className="min-h-screen bg-surface-page">
      <header className="mx-auto flex max-w-content items-center justify-between px-4 py-4 sm:px-6">
        <Logo />
        <div className="flex items-center gap-2">
          <Link to="/login" className="btn-ghost text-sm">Log in</Link>
          <Link to="/register" className="btn-primary text-sm">Register</Link>
        </div>
      </header>

      {/* Hero - a bold dark focal block so the page has weight and energy */}
      <section className="mx-auto max-w-content px-4 pt-4 sm:px-6 sm:pt-6">
        <div className="relative overflow-hidden rounded-[28px] border-2 border-ink bg-ink px-6 py-14 shadow-sticker sm:px-14 sm:py-20">
          {/* dotted texture */}
          <div className="pointer-events-none absolute inset-0 opacity-[0.35]"
            style={{ backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.10) 1px, transparent 1px)', backgroundSize: '22px 22px' }} />
          {/* spark bursts */}
          <RayBurst className="pointer-events-none absolute -right-10 -top-10 h-52 w-52 opacity-90" />
          <RayBurst className="pointer-events-none absolute -bottom-16 -left-16 h-48 w-48 opacity-30" />

          <div className="relative max-w-3xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand px-3.5 py-1.5 text-xs font-bold uppercase tracking-wide text-white">
              <Sparkles size={13} /> Recruitment 2026 - now open
            </span>

            <h1 className="mt-5 font-display text-4xl font-extrabold leading-[1.05] tracking-tight text-white sm:text-6xl">
              Join the club that turns{' '}
              <span className="text-spark">ideas</span> into things that{' '}
              <span className="relative whitespace-nowrap">
                work.
                <svg viewBox="0 0 240 24" preserveAspectRatio="none"
                  className="absolute -bottom-2 left-0 h-3 w-full" aria-hidden="true">
                  <path d="M4 15 C 60 6, 130 6, 236 12" stroke="#FC073E" strokeWidth="6" strokeLinecap="round" fill="none" />
                </svg>
              </span>
            </h1>

            <p className="mt-7 max-w-xl text-base text-white/70 sm:text-lg">
              Register, apply to a domain, take the task-based test, and track your
              result - all in one place. Junior Core recruitment is live.
            </p>

            <div className="mt-9 flex flex-wrap gap-3">
              <Link to="/register"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-brand px-6 py-3 text-base font-semibold text-white shadow-[3px_3px_0_#FFC21F] transition-all hover:bg-brand-deep active:translate-x-[3px] active:translate-y-[3px] active:shadow-none motion-reduce:active:translate-x-0 motion-reduce:active:translate-y-0">
                <UserPlus size={18} /> Register
              </Link>
              <Link to="/login"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-6 py-3 text-base font-semibold text-ink shadow-[3px_3px_0_#FC073E] transition-all hover:bg-white/90 active:translate-x-[3px] active:translate-y-[3px] active:shadow-none motion-reduce:active:translate-x-0 motion-reduce:active:translate-y-0">
                <LogIn size={18} /> Student login
              </Link>
              <Link to="/admin/login"
                className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-white/30 px-6 py-3 text-base font-semibold text-white transition-colors hover:bg-white/10">
                <ShieldCheck size={18} /> Admin
              </Link>
              <a href="#how"
                className="inline-flex items-center justify-center gap-2 rounded-full px-4 py-3 text-base font-semibold text-white/70 transition-colors hover:text-white">
                How it works <ArrowRight size={17} />
              </a>
            </div>

            <p className="mt-8 text-sm font-medium text-white/45">
              6 domains · task-based test · submit via GitHub or Drive
            </p>
          </div>
        </div>
      </section>

      {/* How it works - a real sequence, so numbers are meaningful */}
      <section id="how" className="mx-auto max-w-content px-4 py-14 sm:px-6">
        <h2 className="text-center font-display text-2xl font-bold text-ink sm:text-3xl">How recruitment works</h2>
        <ol className="mt-9 grid gap-4 sm:grid-cols-3">
          {STEPS.map((s) => (
            <li key={s.n} className="card p-6">
              <span className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-ink bg-spark font-display text-lg font-extrabold text-ink shadow-sticker-sm">
                {s.n}
              </span>
              <h3 className="mt-4 font-display text-lg font-bold text-ink">{s.title}</h3>
              <p className="mt-1.5 text-sm text-ink-soft">{s.body}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Domains */}
      <section className="mx-auto max-w-content px-4 pb-16 sm:px-6">
        <div className="card-outline p-6 sm:p-8">
          <h2 className="font-display text-xl font-bold text-ink sm:text-2xl">Domains you can apply for</h2>
          <p className="mt-1.5 max-w-2xl text-sm text-ink-soft">
            Pick a core domain when you apply. Even if you're selected for another,
            you can still contribute across domains and switch later based on interest and performance.
          </p>
          <div className="mt-5 flex flex-wrap gap-2.5">
            {DOMAINS.map((d, i) => (
              <span key={d.key}
                className={`badge px-3.5 py-1.5 text-sm ${i % 2 === 0 ? 'bg-brand-soft text-brand-deep' : 'border border-line bg-surface-page text-ink-soft'}`}>
                {d.label}
              </span>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t border-line py-8 text-center text-sm text-ink-faint">
        Innovators Quest · Recruitment Portal
      </footer>
    </div>
  )
}
