import axios from 'axios'

const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '')

export const api = axios.create({
  baseURL: `${API_BASE}/api/v1`,
  headers: {
    'Content-Type': 'application/json',
  },
})

export function getApiUrl(path: string): string {
  return `${API_BASE}${path}`
}

/**
 * The token a request will actually be sent with.
 *
 * The request interceptor below reads the token from localStorage for every
 * call, so this is the single source of truth for "which account is signed in".
 * Code that must not mix accounts (e.g. the profile-photo cache) compares this
 * value before and after a request instead of trusting component state.
 */
export function getSessionToken(): string | null {
  return localStorage.getItem('token')
}

// Request interceptor
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)
