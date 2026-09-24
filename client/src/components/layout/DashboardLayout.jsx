import { useState, useEffect } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { Menu, X, LogOut } from 'lucide-react'
import Logo from '../ui/Logo'
import { useAuth } from '../../context/AuthContext'

// One shell for both student and admin dashboards.
// Props: nav = [{ to, label, icon }], loginPath = where to send after logout.
export default function DashboardLayout({ nav, loginPath = '/login' }) {
  const [open, setOpen] = useState(false)
  const { user, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => { setOpen(false) }, [location.pathname])
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [open])

  const handleLogout = async () => {
    await logout()
    navigate(loginPath, { replace: true })
  }

  const NavItems = () => (
    <nav className="flex flex-col gap-1">
      {nav.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          end
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-full px-4 py-2.5 text-sm font-semibold transition-colors ${
              isActive
                ? 'bg-brand text-white'
                : 'text-ink-soft hover:bg-surface-page hover:text-ink'
            }`
          }
        >
          {Icon && <Icon size={18} className="shrink-0" />}
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  )

  const initials = (user?.name || '?')
    .split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase()

  return (
    <div className="min-h-screen bg-surface-page">
      {/* Top bar */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-line bg-surface px-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="btn-ghost -ml-2 h-10 w-10 rounded-full p-0 lg:hidden"
            aria-label="Open menu" aria-expanded={open}
            onClick={() => setOpen(true)}
          >
            <Menu size={22} />
          </button>
          <Logo size="sm" />
        </div>
        <button type="button" onClick={handleLogout} className="btn-secondary h-9 px-3 py-0 text-xs">
          <LogOut size={15} />
          <span className="hidden sm:inline">Log out</span>
        </button>
      </header>

      <div className="mx-auto flex w-full max-w-content gap-6 px-4 py-6">
        <aside className="hidden w-60 shrink-0 lg:block">
          <div className="sticky top-20">
            <NavItems />
          </div>
        </aside>

        <main className="min-w-0 flex-1">
          {/* Identity band - name + VIT email always visible up top */}
          <div className="mb-6 flex items-center gap-3 rounded-card border-2 border-ink bg-surface px-4 py-3 shadow-sticker-sm">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand text-sm font-bold text-white">
              {initials}
            </span>
            <div className="min-w-0">
              <p className="truncate font-display text-base font-bold text-ink">{user?.name}</p>
              <p className="truncate text-sm text-ink-soft">{user?.email}</p>
            </div>
            {user?.role === 'admin' && (
              <span className="badge-red ml-auto">Admin</span>
            )}
          </div>

          <Outlet />
        </main>
      </div>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setOpen(false)} aria-hidden="true" />
          <div className="absolute left-0 top-0 flex h-full w-72 max-w-[85%] flex-col bg-surface shadow-xl">
            <div className="flex h-14 items-center justify-between border-b border-line px-4">
              <Logo size="sm" />
              <button
                type="button" className="btn-ghost h-10 w-10 rounded-full p-0"
                aria-label="Close menu" onClick={() => setOpen(false)}
              >
                <X size={22} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-3"><NavItems /></div>
          </div>
        </div>
      )}
    </div>
  )
}
