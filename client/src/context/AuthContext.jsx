import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import api, { setAuthToken, setUnauthorizedHandler } from '../lib/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true) // true while restoring session

  useEffect(() => {
    setUnauthorizedHandler(() => setUser(null))
    return () => setUnauthorizedHandler(null)
  }, [])

  // On first load, ask the server who we are (cookie or Bearer token).
  useEffect(() => {
    let active = true
    api
      .get('/api/students/profile')
      .then((res) => {
        const u = res.data?.user
        if (active) setUser(u && typeof u === 'object' && u.role ? u : null)
      })
      .catch(() => {
        if (active) {
          setAuthToken(null)
          setUser(null)
        }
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
    if (res.data?.token) setAuthToken(res.data.token)
    setUser(res.data.user)
    return res.data.user
  }, [])

  const adminLogin = useCallback(async (payload) => {
    const res = await api.post('/api/auth/admin-login', payload)
    if (res.data?.token) setAuthToken(res.data.token)
    setUser(res.data.user)
    return res.data.user
  }, [])

  const register = useCallback(async (payload) => {
    const res = await api.post('/api/auth/register', payload)
    if (res.data?.token) setAuthToken(res.data.token)
    setUser(res.data.user)
    return res.data.user
  }, [])

  const logout = useCallback(async () => {
    try {
      await api.post('/api/auth/logout')
    } finally {
      setAuthToken(null)
      setUser(null)
    }
  }, [])

  const value = { user, loading, login, adminLogin, register, logout, setUser }
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
