import { Link } from 'react-router-dom'
import Logo from '../ui/Logo'

// Centered auth shell used by login / register / forgot-password.
export default function AuthLayout({ title, subtitle, children, footer, wide = false }) {
  return (
    <div className="flex min-h-screen flex-col bg-surface-page">
      <header className="px-4 py-4 sm:px-6">
        <Link to="/" aria-label="Innovators Quest home" className="inline-block">
          <Logo />
        </Link>
      </header>
      <main className="flex flex-1 items-start justify-center px-4 pb-12 sm:items-center">
        <div className={wide ? 'w-full max-w-3xl' : 'w-full max-w-md'}>
          <div className="card-outline p-6 sm:p-8">
            <h1 className="text-2xl font-bold tracking-tight text-ink">{title}</h1>
            {subtitle && <p className="mt-1.5 text-sm text-ink-soft">{subtitle}</p>}
            <div className="mt-6">{children}</div>
          </div>
          {footer && <div className="mt-5 text-center text-sm text-ink-soft">{footer}</div>}
        </div>
      </main>
    </div>
  )
}
