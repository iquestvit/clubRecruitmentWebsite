import { Link } from 'react-router-dom'
import Logo from '../components/ui/Logo'

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-surface-page px-4 text-center">
      <Logo />
      <div>
        <p className="font-display text-6xl font-extrabold text-brand">404</p>
        <p className="mt-2 text-lg font-semibold text-ink">This page went off-quest.</p>
        <p className="mt-1 text-sm text-ink-soft">The page you’re looking for doesn’t exist.</p>
      </div>
      <Link to="/" className="btn-primary">Back home</Link>
    </div>
  )
}
