
import { Link } from 'react-router-dom'
import {
  UserPlus,
  LogIn,
  ShieldCheck,
  ArrowRight,
  ArrowUpRight,
  Sparkles,
  Lightbulb,
  Code2,
  Rocket,
  CheckCircle2,
  MoveUpRight,
  Zap,
  Users,
} from 'lucide-react'

import Logo from '../components/ui/Logo'
import { DOMAINS } from '../lib/domains'

const STEPS = [
  {
    n: '01',
    icon: UserPlus,
    title: 'Create your account',
    body: 'Register using your VIT email and set up your security questions.',
    color: 'bg-[#FFF0F2]',
    iconColor: 'text-[#FC073E]',
  },
  {
    n: '02',
    icon: Code2,
    title: 'Show what you can do',
    body: 'Choose your domains, complete the application and submit your task.',
    color: 'bg-[#FFF6D9]',
    iconColor: 'text-[#B77B00]',
  },
  {
    n: '03',
    icon: Rocket,
    title: 'Become an innovator',
    body: 'Track recruitment updates and check your selection result in your dashboard.',
    color: 'bg-[#F0EEFF]',
    iconColor: 'text-[#7454D6]',
  },
]

export default function Landing() {
  return (
    <div className="min-h-screen overflow-hidden bg-[#FAF9F7] text-[#211514]">

      {/* HEADER */}
      <header className="relative z-20 mx-auto flex max-w-[1400px] items-center justify-between px-5 py-5 sm:px-10 lg:px-16">

        <Logo />

        <nav className="hidden items-center gap-9 text-sm font-semibold text-[#6F6563] md:flex">
          <a href="#how" className="transition-colors hover:text-[#FC073E]">
            How it works
          </a>
          <a href="#domains" className="transition-colors hover:text-[#FC073E]">
            Domains
          </a>
        </nav>

        <div className="flex items-center gap-3">
          <Link
            to="/login"
            className="hidden rounded-full px-5 py-3 text-sm font-bold transition hover:bg-black/5 sm:block"
          >
            Log in
          </Link>

          <Link
            to="/register"
            className="inline-flex items-center gap-2 rounded-full bg-[#FC073E] px-5 py-3 text-sm font-bold text-white shadow-[3px_4px_0_#FFC21F] transition-all hover:-translate-y-1 hover:shadow-[3px_7px_0_#FFC21F]"
          >
            Join us <ArrowUpRight size={17} />
          </Link>
        </div>
      </header>

      {/* HERO */}
      <main>
        <section className="mx-auto max-w-[1400px] px-4 sm:px-10 lg:px-16">

          <div className="relative overflow-hidden rounded-[30px] bg-[#191211] px-6 py-14 shadow-2xl sm:rounded-[40px] sm:px-12 sm:py-20 lg:px-16 lg:py-24">

            {/* Background decoration */}
            <div className="pointer-events-none absolute -right-40 -top-48 h-[550px] w-[550px] rounded-full bg-[#FC073E]/15 blur-[110px]" />
            <div className="pointer-events-none absolute -bottom-60 right-20 h-[450px] w-[450px] rounded-full bg-[#FFC21F]/10 blur-[100px]" />

            <div className="relative z-10 grid items-center gap-14 lg:grid-cols-[1.15fr_0.85fr]">

              {/* Hero Content */}
              <div>

                <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-[#FC073E]/50 bg-[#FC073E]/15 px-4 py-2.5 text-sm font-bold text-white shadow-[3px_3px_0_#FFC21F]">
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#FFC21F] opacity-75" />
                    <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#FFC21F]" />
                  </span>
                  Recruitment 2026 · NOW OPEN
                </div>

                <h1 className="max-w-3xl font-display text-4xl font-extrabold leading-[1.08] tracking-tight text-white sm:text-6xl lg:text-[76px]">
                  Don't just have
                  <br />
                  <span className="text-[#FFC21F]">ideas.</span>
                  <br />
                  Make them
                  <br />
                  <span className="relative inline-block">
                    happen.
                    <svg
                      viewBox="0 0 260 20"
                      className="absolute -bottom-3 left-0 h-4 w-full"
                      preserveAspectRatio="none"
                    >
                      <path
                        d="M3 12 Q130 2 255 12"
                        stroke="#FC073E"
                        strokeWidth="7"
                        strokeLinecap="round"
                        fill="none"
                      />
                    </svg>
                  </span>
                </h1>

                <p className="mt-9 max-w-xl text-base leading-8 text-white/65 sm:text-lg">
                  A place for curious minds, creative thinkers and people who
                  love building things. Explore technology, collaborate and
                  turn your ideas into reality with Innovators Quest.
                </p>

                {/* Buttons */}
                <div className="mt-10 flex flex-wrap items-center gap-4">

                  <Link
                    to="/register"
                    className="group inline-flex items-center gap-3 rounded-full bg-[#FC073E] px-7 py-4 font-bold text-white shadow-[4px_5px_0_#FFC21F] transition-all hover:-translate-y-1 hover:shadow-[4px_8px_0_#FFC21F] active:translate-y-1 active:shadow-none"
                  >
                    <UserPlus size={20} />
                    Register now
                    <ArrowUpRight size={19} className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
                  </Link>

                  <Link
                    to="/login"
                    className="inline-flex items-center gap-3 rounded-full border border-white/20 bg-white px-7 py-4 font-bold text-[#191211] transition hover:-translate-y-1 hover:bg-[#FFF6D9]"
                  >
                    <LogIn size={19} />
                    Student login
                  </Link>

                </div>

                <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm font-medium text-white/45">
                  <span className="flex items-center gap-2">
                    <CheckCircle2 size={16} className="text-[#FFC21F]" />
                    6 Domains
                  </span>
                  <span className="flex items-center gap-2">
                    <CheckCircle2 size={16} className="text-[#FFC21F]" />
                    Task-based selection
                  </span>
                  <span className="flex items-center gap-2">
                    <CheckCircle2 size={16} className="text-[#FFC21F]" />
                    Student dashboard
                  </span>
                </div>
              </div>

              {/* Hero Illustration */}
              <div className="relative mx-auto w-full max-w-[430px]">

                <div className="absolute inset-5 rounded-full bg-[#FC073E]/20 blur-[70px]" />

                <div className="relative rotate-2 rounded-[35px] border border-white/10 bg-white/[0.06] p-5 shadow-2xl backdrop-blur-xl transition-transform duration-500 hover:rotate-0 sm:p-7">

                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-[0.2em] text-white/40">
                      THE INNOVATION SPACE
                    </span>
                    <Sparkles size={20} className="text-[#FFC21F]" />
                  </div>

                  <div className="relative my-9 flex aspect-square items-center justify-center">

                    <div className="absolute h-[90%] w-[90%] rounded-full border border-dashed border-white/20 animate-[spin_35s_linear_infinite]" />

                    <div className="absolute h-[70%] w-[70%] rounded-full border border-[#FFC21F]/30" />

                    <div className="absolute -right-1 top-12 rounded-2xl bg-[#FFC21F] p-4 text-[#191211] shadow-xl">
                      <Lightbulb size={30} />
                    </div>

                    <div className="absolute -bottom-1 left-8 rounded-2xl bg-[#FC073E] p-4 text-white shadow-xl">
                      <Code2 size={28} />
                    </div>

                    <div className="relative flex h-40 w-40 flex-col items-center justify-center rounded-[40px] border border-white/20 bg-gradient-to-br from-[#FC073E] to-[#A80029] shadow-[0_20px_70px_rgba(252,7,62,0.3)] sm:h-48 sm:w-48">

                      <Sparkles size={48} className="mb-3 text-[#FFC21F]" />

                      <span className="text-center font-display text-2xl font-black tracking-tight text-white">
                        THINK.
                      </span>
                      <span className="text-center font-display text-2xl font-black tracking-tight text-[#FFC21F]">
                        CREATE.
                      </span>
                    </div>

                    <div className="absolute -left-3 top-14 rounded-xl border border-white/10 bg-[#302421] px-3 py-2 text-xs font-bold text-white shadow-xl">
                      Think different.
                    </div>

                    <div className="absolute -right-3 bottom-12 rounded-xl border border-white/10 bg-[#302421] px-3 py-2 text-xs font-bold text-white shadow-xl">
                      Build together.
                    </div>
                  </div>

                  <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-5">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs font-semibold text-white/40">
                          YOUR NEXT CHAPTER
                        </p>
                        <p className="mt-1 text-lg font-extrabold text-white">
                          Starts here.
                        </p>
                      </div>
                      <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#FFC21F] text-[#191211]">
                        <MoveUpRight size={22} />
                      </div>
                    </div>
                  </div>

                </div>

                <div className="absolute -bottom-5 -left-4 -rotate-6 rounded-xl bg-[#FFC21F] px-5 py-3 font-display text-sm font-black text-[#191211] shadow-xl sm:-left-8">
                  IDEAS → IMPACT!
                </div>

              </div>
            </div>
          </div>
        </section>

        {/* ABOUT / VALUE STRIP */}
        <section className="mx-auto max-w-[1400px] px-4 pt-14 sm:px-10 lg:px-16">

          <div className="grid gap-5 rounded-[28px] border border-[#EAE5E1] bg-white p-6 shadow-sm sm:grid-cols-3 sm:p-8">

            {[
              { icon: Lightbulb, title: 'Think creatively', text: 'Bring your ideas to life.' },
              { icon: Users, title: 'Build together', text: 'Learn and collaborate.' },
              { icon: Zap, title: 'Make an impact', text: 'Create things that matter.' },
            ].map((item) => (
              <div key={item.title} className="flex items-center gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#FFF0F2] text-[#FC073E]">
                  <item.icon size={25} />
                </div>
                <div>
                  <h3 className="font-display text-base font-extrabold">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-sm text-[#827875]">
                    {item.text}
                  </p>
                </div>
              </div>
            ))}

          </div>
        </section>

        {/* HOW IT WORKS */}
        <section
          id="how"
          className="mx-auto max-w-[1400px] px-4 py-24 sm:px-10 lg:px-16"
        >

          <div className="mx-auto mb-12 max-w-2xl text-center">
            <span className="inline-flex rounded-full bg-[#FFF0F2] px-4 py-2 text-xs font-extrabold uppercase tracking-widest text-[#FC073E]">
              Your journey starts here
            </span>

            <h2 className="mt-5 font-display text-3xl font-black tracking-tight sm:text-5xl">
              Three steps.
              <span className="text-[#FC073E]"> One big opportunity.</span>
            </h2>

            <p className="mt-4 text-base leading-7 text-[#827875]">
              Getting started with Innovators Quest is simple.
              Here's everything you need to do.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-3">

            {STEPS.map((step) => {
              const Icon = step.icon

              return (
                <div
                  key={step.n}
                  className="group relative overflow-hidden rounded-[28px] border border-[#EAE5E1] bg-white p-7 transition-all duration-300 hover:-translate-y-2 hover:border-[#FC073E]/30 hover:shadow-xl sm:p-9"
                >
                  <div className="flex items-center justify-between">
                    <div className={`flex h-14 w-14 items-center justify-center rounded-2xl ${step.color} ${step.iconColor}`}>
                      <Icon size={27} />
                    </div>
                    <span className="font-display text-5xl font-black text-[#F2EFED]">
                      {step.n}
                    </span>
                  </div>

                  <h3 className="mt-8 font-display text-xl font-extrabold">
                    {step.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-[#827875]">
                    {step.body}
                  </p>

                  <div className="mt-8 flex items-center gap-2 text-sm font-bold text-[#FC073E]">
                    Step {step.n}
                    <ArrowRight size={17} className="transition-transform group-hover:translate-x-2" />
                  </div>
                </div>
              )
            })}

          </div>
        </section>

        {/* DOMAINS */}
        <section
          id="domains"
          className="mx-auto max-w-[1400px] px-4 pb-24 sm:px-10 lg:px-16"
        >

          <div className="relative overflow-hidden rounded-[35px] bg-[#191211] p-7 sm:p-12 lg:p-16">

            <div className="pointer-events-none absolute -right-20 -top-20 h-80 w-80 rounded-full bg-[#FC073E]/15 blur-[90px]" />

            <div className="relative z-10">

              <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">

                <div>
                  <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#FFC21F]">
                    Explore your potential
                  </span>

                  <h2 className="mt-4 font-display text-3xl font-black text-white sm:text-5xl">
                    Find your
                    <span className="text-[#FFC21F]"> domain.</span>
                  </h2>

                  <p className="mt-4 max-w-xl text-sm leading-7 text-white/55 sm:text-base">
                    Discover where your interests meet your skills.
                    Choose a core domain and start building something amazing.
                  </p>
                </div>

                <Link
                  to="/register"
                  className="inline-flex w-fit items-center gap-2 rounded-full bg-[#FC073E] px-6 py-3.5 text-sm font-bold text-white shadow-[3px_4px_0_#FFC21F] transition hover:-translate-y-1"
                >
                  Apply now <ArrowUpRight size={18} />
                </Link>

              </div>

              <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">

                {DOMAINS.map((domain, i) => (
                  <div
                    key={domain.key}
                    className="group flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.05] p-5 transition-all duration-300 hover:border-[#FFC21F]/50 hover:bg-white/[0.10]"
                  >
                    <div className="flex items-center gap-4">
                      <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${i % 2 === 0 ? 'bg-[#FC073E] text-white' : 'bg-[#FFC21F] text-[#191211]'}`}>
                        {i % 2 === 0 ? <Code2 size={21} /> : <Sparkles size={21} />}
                      </div>

                      <span className="font-bold text-white">
                        {domain.label}
                      </span>
                    </div>

                    <ArrowUpRight
                      size={19}
                      className="text-white/30 transition-all group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-[#FFC21F]"
                    />
                  </div>
                ))}

              </div>

              <p className="mt-7 max-w-3xl text-sm leading-6 text-white/45">
                Select your preferred core domain when applying. You can
                contribute across domains and explore other areas based on
                your interests and performance.
              </p>

            </div>
          </div>
        </section>

        {/* FINAL CTA */}
        <section className="mx-auto max-w-[1400px] px-4 pb-24 sm:px-10 lg:px-16">

          <div className="relative overflow-hidden rounded-[32px] border-2 border-[#211514] bg-[#FFC21F] px-6 py-14 text-center shadow-[8px_8px_0_#211514] sm:px-12 sm:py-16">

            <div className="pointer-events-none absolute -left-20 -top-24 h-64 w-64 rounded-full border-[35px] border-[#211514]/5" />
            <div className="pointer-events-none absolute -bottom-28 -right-20 h-72 w-72 rounded-full border-[35px] border-[#211514]/5" />

            <div className="relative z-10">
              <Sparkles size={35} className="mx-auto text-[#FC073E]" />

              <h2 className="mt-5 font-display text-3xl font-black tracking-tight text-[#211514] sm:text-5xl">
                Your ideas deserve
                <br />
                a place to grow.
              </h2>

              <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-[#211514]/65 sm:text-base">
                Take the first step. Join a community of creators,
                problem-solvers and innovators.
              </p>

              <Link
                to="/register"
                className="mt-8 inline-flex items-center gap-3 rounded-full bg-[#FC073E] px-8 py-4 font-bold text-white shadow-[4px_5px_0_#211514] transition-all hover:-translate-y-1 hover:shadow-[4px_8px_0_#211514]"
              >
                Become a member
                <ArrowUpRight size={20} />
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="border-t border-[#EAE5E1] bg-white">
        <div className="mx-auto flex max-w-[1400px] flex-col items-center justify-between gap-5 px-5 py-9 text-center sm:flex-row sm:px-10 sm:text-left lg:px-16">

          <div>
            <Logo />
            <p className="mt-2 text-xs text-[#827875]">
              Think different. Build together. Make an impact.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-5 text-sm font-semibold text-[#827875]">
            <a href="#how" className="transition hover:text-[#FC073E]">
              How it works
            </a>
            <a href="#domains" className="transition hover:text-[#FC073E]">
              Domains
            </a>
            <Link to="/login" className="transition hover:text-[#FC073E]">
              Student login
            </Link>
            <Link to="/admin/login" className="transition hover:text-[#FC073E]">
              Admin
            </Link>
          </div>

          <p className="text-xs text-[#A49B97]">
            © {new Date().getFullYear()} Innovators Quest
          </p>

        </div>
      </footer>

    </div>
  )
}
