import axios from 'axios'

const TOKEN_KEY = 'iquest_auth_token'
let memoryToken = null
let unauthorizedHandler = null

export function getAuthToken() {
  if (memoryToken) return memoryToken
  try {
    return window.localStorage.getItem(TOKEN_KEY)
  } catch {
    return null
  }
}

export function setAuthToken(token) {
  memoryToken = token || null
  try {
    if (token) window.localStorage.setItem(TOKEN_KEY, token)
    else window.localStorage.removeItem(TOKEN_KEY)
  } catch {
    // Storage may be unavailable in strict private browsing; keep in memory.
  }
}

export function setUnauthorizedHandler(fn) {
  unauthorizedHandler = fn
}

// Base URL is empty in dev (Vite proxies /api -> backend). In production,
// set VITE_API_URL to the deployed backend origin.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '',
  withCredentials: true, // send/receive the HTTP-only auth cookie
})

// Also send Bearer token so auth works on browsers that block cross-site
// third-party cookies (e.g., iOS Safari/Chrome and Incognito mode).
api.interceptors.request.use((config) => {
  const token = getAuthToken()
  if (token) {
    config.headers = config.headers || {}
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Normalize server errors into a single readable message for the UI.
api.interceptors.response.use(
  (res) => res,
  (err) => {
    const url = err.config?.url || ''
    if (err.response?.status === 401 && !url.startsWith('/api/auth/')) {
      setAuthToken(null)
      if (unauthorizedHandler) unauthorizedHandler()
    }
    const message =
      err.response?.data?.message ||
      err.response?.data?.error ||
      err.message ||
      'Something went wrong. Please try again.'
    const error = new Error(message)
    error.status = err.response?.status
    error.data = err.response?.data // extra fields such as retryAfter
    return Promise.reject(error)
  },
)

export default api
