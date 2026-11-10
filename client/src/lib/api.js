import axios from 'axios'

// Base URL is empty in dev (Vite proxies /api -> backend). In production,
// set VITE_API_URL to the deployed backend origin.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '',
  withCredentials: true, // send/receive the HTTP-only auth cookie
})

// Normalize server errors into a single readable message for the UI.
api.interceptors.response.use(
  (res) => res,
  (err) => {
    const message =
      err.response?.data?.message ||
      err.response?.data?.error ||
      err.message ||
      'Something went wrong. Please try again.'
<<<<<<< HEAD
    const error = new Error(message)
    error.data = err.response?.data // extra fields such as retryAfter
    return Promise.reject(error)
=======
    return Promise.reject(new Error(message))
>>>>>>> 04e7ab0933fae41fac135cf3ed94c589352582d2
  },
)

export default api
