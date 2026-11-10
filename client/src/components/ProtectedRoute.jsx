import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Spinner from './ui/Spinner'

// Wrap routes that require a session. Pass role="admin" to gate admin pages.
export default function ProtectedRoute({ children, role }) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) return <Spinner full />

  if (!user) {
    const to = role === 'admin' ? '/admin/login' : '/login'
    return <Navigate to={to} replace state={{ from: location }} />
  }

  if (role && user.role !== role) {
    // Logged in but wrong role: send to their own home.
    return <Navigate to={user.role === 'admin' ? '/admin' : '/dashboard'} replace />
  }

  return children
}
