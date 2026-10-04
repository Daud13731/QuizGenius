import { createContext, useContext, useState, ReactNode, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { api, getSessionToken } from '../utils/api'
import { resetProfilePhotoCache } from '../utils/profilePhoto'
import { MOBILE_NOTICE_PATH, useMobileViewport } from '../hooks/useMobileViewport'
import toast from 'react-hot-toast'

interface User {
  id: number
  email: string
  full_name: string
  role: 'teacher' | 'student'
  university?: string
  department?: string
  subject?: string
  roll_number?: string
  batch?: string
  student_id?: string
  is_active?: boolean
  created_at?: string
  /** True when the user has a photo stored on the server. */
  has_profile_picture?: boolean
  /** Version stamp for the stored photo, used to bust the browser cache. */
  profile_picture_updated_at?: string | null
  default_num_mcq?: number | null
  default_num_short?: number | null
  default_num_long?: number | null
  default_difficulty?: string | null
  default_time_limit?: number | null
  /**
   * Present only if the API ever reports a stored plan. QuizGenius keeps no
   * subscription records today, so accounts resolve to the Free plan.
   */
  subscription_plan?: string | null
}

interface AuthContextType {
  user: User | null
  token: string | null
  login: (email: string, password: string) => Promise<void>
  register: (data: any) => Promise<void>
  logout: () => void
  /** Re-read the signed-in user from the API (after a profile/photo update). */
  refreshUser: () => Promise<void>
  isLoading: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'))
  const [isLoading, setIsLoading] = useState(!!localStorage.getItem('token'))
  const navigate = useNavigate()
  const isMobile = useMobileViewport()

  // Token the in-memory user and avatar cache currently belong to.
  const activeToken = useRef<string | null>(null)

  useEffect(() => {
    if (token) {
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`
      if (activeToken.current !== token) {
        activeToken.current = token
        // A different token is a different account/session. Drop the previous
        // account before the new one loads so its name, photo and avatar can
        // never be rendered under the incoming session.
        setUser(null)
        resetProfilePhotoCache()
      }
      fetchUser()
    } else {
      activeToken.current = null
      delete api.defaults.headers.common['Authorization']
      setIsLoading(false)
    }
  }, [token])

  const fetchUser = async () => {
    // Requests are sent with whichever token is stored when they are dispatched,
    // so a response can only be trusted while that same account is still signed
    // in. Otherwise a slow reply from the previous account would overwrite the
    // new account's profile and avatar state.
    const requestToken = getSessionToken()
    try {
      const response = await api.get('/auth/me')
      if (getSessionToken() !== requestToken) return
      setUser(response.data)
    } catch (error) {
      // Only invalidate the session that actually failed.
      if (getSessionToken() !== requestToken) return
      localStorage.removeItem('token')
      setToken(null)
      delete api.defaults.headers.common['Authorization']
    } finally {
      if (getSessionToken() === requestToken) {
        setIsLoading(false)
      }
    }
  }

  const refreshUser = async () => {
    try {
      const response = await api.get('/auth/me')
      setUser(response.data)
    } catch (error) {
      // Keep the current session state if the refresh fails; do not log out.
    }
  }

  const login = async (email: string, password: string) => {
    setIsLoading(true)
    try {
      const response = await api.post('/auth/login', { email, password })
      const { access_token } = response.data
      localStorage.setItem('token', access_token)
      // Clear the previous account in the same update as the new token so no
      // render can pair the old user's profile or photo with the new session.
      setUser(null)
      setToken(access_token)
      api.defaults.headers.common['Authorization'] = `Bearer ${access_token}`
      
      // Fetch user info and redirect based on role
      const userResponse = await api.get('/auth/me')
      const currentUser = userResponse.data
      setUser(currentUser)
      toast.success('Welcome back!')

      // Phones get the desktop-recommended notice instead of a dashboard. The account
      // and token stay valid, so the next sign-in from a computer lands on the
      // dashboard below as usual.
      if (isMobile) {
        navigate(MOBILE_NOTICE_PATH)
      } else if (currentUser.role === 'teacher') {
        navigate('/teacher/dashboard')
      } else if (currentUser.role === 'student') {
        navigate('/student/dashboard')
      }
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Login failed')
      throw error
    } finally {
      setIsLoading(false)
    }
  }

  const register = async (data: any) => {
    setIsLoading(true)
    try {
      await api.post('/auth/register', data)
      await login(data.email, data.password)
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Registration failed')
      throw error
    } finally {
      setIsLoading(false)
    }
  }

  const logout = () => {
    localStorage.removeItem('token')
    setToken(null)
    setUser(null)
    // Revoke every cached photo blob immediately: nothing from this session
    // may be shown to whoever signs in next.
    resetProfilePhotoCache()
    delete api.defaults.headers.common['Authorization']
    toast.success('Logged out successfully')
    navigate('/')
  }

  return (
    <AuthContext.Provider value={{ user, token, login, register, logout, refreshUser, isLoading }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}