import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import api from '../lib/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true) // true while restoring session

  // On first load, ask the server who we are (cookie-based).
  useEffect(() => {
    let active = true
    api
      .get('/api/students/profile')
      .then((res) => {
        if (active) setUser(res.data.user || res.data)
      })
      .catch(() => {
        if (active) setUser(null)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const login = useCallback(async (email, password) => {
    const res = await api.post('/api/auth/login', { email, password })
    setUser(res.data.user)
    return res.data.user
  }, [])

<<<<<<< HEAD
  const adminLogin = useCallback(async (payload) => {
    const res = await api.post('/api/auth/admin-login', payload)
    setUser(res.data.user)
    return res.data.user
  }, [])

=======
>>>>>>> 04e7ab0933fae41fac135cf3ed94c589352582d2
  const register = useCallback(async (payload) => {
    const res = await api.post('/api/auth/register', payload)
    setUser(res.data.user)
    return res.data.user
  }, [])

  const logout = useCallback(async () => {
    try {
      await api.post('/api/auth/logout')
    } finally {
      setUser(null)
    }
  }, [])

<<<<<<< HEAD
  const value = { user, loading, login, adminLogin, register, logout, setUser }
=======
  const value = { user, loading, login, register, logout, setUser }
>>>>>>> 04e7ab0933fae41fac135cf3ed94c589352582d2
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
