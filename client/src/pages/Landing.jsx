
import { Link } from 'react-router-dom'
import {
  UserPlus,
  LogIn,
  ShieldCheck,
  ArrowRight,
} from 'lucide-react'

import Logo from '../components/ui/Logo'
import { DOMAINS } from '../lib/domains'

const STEPS = [
  {
    n: 1,
    title: 'Register',
    body: 'Create your account with your VIT email and set two security questions.',
  },
  {
    n: 2,
    title: 'Apply & take the test',
    body: 'Fill the short application, pick your domains, and submit your task links.',
  },
  {
    n: 3,
    title: 'Get your result',
    body: 'Track notices and see your selection outcome right in your dashboard.',
  },
]

export default function Landing() {
  return (
    <div className="min-h-screen bg-surface-page">

      {/* HEADER */}
      <header className="mx-auto flex max-w-content items-center justify-between px-4 py-4 sm:px-6">
        <Logo />

        <div className="flex items-center gap-2">
          <Link to="/login" className="btn-ghost text-sm">
            Log in
          </Link>

          <Link to="/register" className="btn-primary text-sm">
            Register
          </Link>
        </div>
      </header>

      {/* HERO SECTION */}
      <section className="mx-auto max-w-content px-4 pt-4 sm:px-6 sm:pt-6">

        <div className="relative overflow-hidden rounded-[28px] border border-white/10 bg-[#191211] px-6 py-12 shadow-sticker sm:px-12 sm:py-16 lg:px-16 lg:py-20">

          {/* Decorative top accent */}
          <div className="absolute right-0 top-0 h-1 w-1/3 bg-gradient-to-l from-[#FFC21F] via-[#FC073E] to-transparent opacity-80" />

          <div className="relative max-w-5xl">

            {/* Recruitment Badge */}
            <div className="mb-9 flex flex-wrap items-center gap-4">

              <span className="inline-flex items-center gap-2 rounded-full border border-[#FC073E] bg-[#FC073E] px-5 py-2.5 text-sm font-bold text-white shadow-[3px_4px_0_#FFC21F]">

                <span className="h-2 w-2 rounded-full bg-[#FFC21F]" />

                RECRUITMENT 2026

                <span className="text-white/50">/</span>

                NOW OPEN

              </span>

              <span className="hidden text-xs font-semibold tracking-[0.2em] text-white/35 sm:block">
                INNOVATORS QUEST · VIT VELLORE
              </span>

            </div>

            {/* Main Heading */}
            <h1 className="font-display text-4xl font-extrabold leading-[1.06] tracking-[-0.045em] text-white sm:text-6xl lg:text-[76px]">

              Join the club that turns{' '}

              <span className="text-[#FFC21F]">
                ideas
              </span>

              <br className="hidden sm:block" />

              {' '}into things that{' '}

              <span className="relative inline-block whitespace-nowrap">

                work.

                <svg
                  viewBox="0 0 220 18"
                  preserveAspectRatio="none"
                  className="absolute -bottom-3 left-0 h-3 w-full"
                  aria-hidden="true"
                >
                  <path
                    d="M4 11 Q110 1 216 10"
                    stroke="#FC073E"
                    strokeWidth="6"
                    strokeLinecap="round"
                    fill="none"
                  />
                </svg>

              </span>

            </h1>

            {/* Description */}
            <p className="mt-9 max-w-2xl text-base leading-8 text-[#BDB5B1] sm:text-lg">

              Register, apply to a domain, take the task-based test, and track your
              result — all in one place. Junior Core recruitment is live.

            </p>

            {/* ACTION BUTTONS */}
            <div className="mt-10 flex flex-wrap items-center gap-4">

              {/* Register */}
              <Link
                to="/register"
                className="group inline-flex items-center justify-center gap-2 rounded-full bg-[#FC073E] px-7 py-4 text-base font-bold text-white shadow-[3px_4px_0_#FFC21F] transition-all duration-200 hover:-translate-y-1 hover:shadow-[3px_7px_0_#FFC21F] active:translate-y-1 active:shadow-none"
              >
                <UserPlus size={19} />

                Register

                <ArrowRight
                  size={17}
                  className="transition-transform group-hover:translate-x-1"
                />
              </Link>

              {/* Student Login */}
              <Link
                to="/login"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-7 py-4 text-base font-bold text-[#191211] shadow-[3px_4px_0_#FC073E] transition-all duration-200 hover:-translate-y-1 hover:shadow-[3px_7px_0_#FC073E]"
              >
                <LogIn size={19} />

                Student login
              </Link>

              {/* Admin */}
              <Link
                to="/admin/login"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-white/25 px-7 py-4 text-base font-semibold text-white transition-all duration-200 hover:border-[#FFC21F] hover:text-[#FFC21F]"
              >
                <ShieldCheck size={19} />

                Admin
              </Link>

              {/* How it works */}
              <a
                href="#how"
                className="group inline-flex items-center gap-2 px-3 py-3 text-sm font-semibold text-white/60 transition-colors hover:text-white sm:text-base"
              >
                How it works

                <ArrowRight
                  size={18}
                  className="transition-transform group-hover:translate-x-1"
                />
              </a>

            </div>

            {/* Bottom Information */}
            <div className="mt-12 flex flex-wrap items-center gap-x-7 gap-y-3 border-t border-white/10 pt-6 text-sm font-medium text-white/45">

              <span>
                01 <span className="ml-1">6 Domains</span>
              </span>

              <span className="hidden text-white/20 sm:inline">/</span>

              <span>
                02 <span className="ml-1">Task-based test</span>
              </span>

              <span className="hidden text-white/20 sm:inline">/</span>

              <span>
                03 <span className="ml-1">GitHub or Drive submission</span>
              </span>

            </div>

          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section
        id="how"
        className="mx-auto max-w-content px-4 py-14 sm:px-6"
      >

        <h2 className="text-center font-display text-2xl font-bold text-ink sm:text-3xl">
          How recruitment works
        </h2>

        <ol className="mt-9 grid gap-4 sm:grid-cols-3">

          {STEPS.map((s) => (
            <li key={s.n} className="card p-6">

              <span className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-ink bg-spark font-display text-lg font-extrabold text-ink shadow-sticker-sm">
                {s.n}
              </span>

              <h3 className="mt-4 font-display text-lg font-bold text-ink">
                {s.title}
              </h3>

              <p className="mt-1.5 text-sm text-ink-soft">
                {s.body}
              </p>

            </li>
          ))}

        </ol>
      </section>

      {/* DOMAINS */}
      <section className="mx-auto max-w-content px-4 pb-16 sm:px-6">

        <div className="card-outline p-6 sm:p-8">

          <h2 className="font-display text-xl font-bold text-ink sm:text-2xl">
            Domains you can apply for
          </h2>

          <p className="mt-1.5 max-w-2xl text-sm text-ink-soft">
            Pick a core domain when you apply. Even if you're selected for another,
            you can still contribute across domains and switch later based on interest and performance.
          </p>

          <div className="mt-5 flex flex-wrap gap-2.5">

            {DOMAINS.map((d, i) => (
              <span
                key={d.key}
                className={`badge px-3.5 py-1.5 text-sm ${
                  i % 2 === 0
                    ? 'bg-brand-soft text-brand-deep'
                    : 'border border-line bg-surface-page text-ink-soft'
                }`}
              >
                {d.label}
              </span>
            ))}

          </div>

        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-line py-8 text-center text-sm text-ink-faint">
        Innovators Quest · Recruitment Portal
      </footer>

    </div>
  )
}
