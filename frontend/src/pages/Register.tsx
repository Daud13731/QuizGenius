import { useState, FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { UserPlus, Mail, Lock, Eye, EyeOff, Sparkles, X } from 'lucide-react'
import { getApiUrl } from '../utils/api'
import AuthBackdrop from '../components/AuthBackdrop'
import { MOBILE_NOTICE_PATH, useMobileViewport } from '../hooks/useMobileViewport'

interface FormData {
  fullName: string
  email: string
  password: string
  confirmPassword: string
  role: 'student' | 'teacher' | ''
}

export default function Register() {
  const navigate = useNavigate()
  const isMobile = useMobileViewport()
  const [formData, setFormData] = useState<FormData>({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: '',
  })
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleRoleSelect = (role: 'student' | 'teacher') => {
    setFormData(prev => ({ ...prev, role }))
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match')
      return
    }

    if (!formData.role) {
      setError('Please select a role')
      return
    }

    // Map form data to backend field names (snake_case)
    const payload = {
      full_name: formData.fullName,
      email: formData.email,
      password: formData.password,
      role: formData.role,
    }

     try {
       // Register user
        const regRes = await fetch(getApiUrl('/api/v1/auth/register'), {
         method: 'POST',
         headers: { 'Content-Type': 'application/json' },
         body: JSON.stringify(payload),
       })

       if (!regRes.ok) {
         const errData = await regRes.json()
         throw new Error(errData.detail || 'Registration failed')
       }

       // Login after successful registration
        const loginRes = await fetch(getApiUrl('/api/v1/auth/login'), {
         method: 'POST',
         headers: { 'Content-Type': 'application/json' },
         body: JSON.stringify({
           email: formData.email,
           password: formData.password,
         }),
       })

       if (!loginRes.ok) {
         const errData = await loginRes.json()
         throw new Error(errData.detail || 'Login failed')
       }

       const loginData = await loginRes.json()
       const token = loginData.access_token
       localStorage.setItem('token', token)

       // Fetch user info
        const userRes = await fetch(getApiUrl('/api/v1/auth/me'), {
         headers: { Authorization: `Bearer ${token}` },
       })

       if (!userRes.ok) {
         throw new Error('Failed to fetch user')
       }

       const userData = await userRes.json()
       localStorage.setItem('user', JSON.stringify(userData))

// Show success and redirect after brief delay
        setSuccess('Account created successfully!')
        setTimeout(() => {
          // The account is created and signed in either way; only the landing screen
          // differs on phones, which get the desktop-recommended notice instead of the
          // dashboard.
          const redirectPath = isMobile
            ? MOBILE_NOTICE_PATH
            : formData.role === 'teacher'
              ? '/teacher/dashboard'
              : '/student/dashboard'
          window.location.href = redirectPath
        }, 500)
     } catch (err: unknown) {
       const errorMessage = err instanceof Error ? err.message : 'An error occurred'
       setError(errorMessage)
     }
  }

  return (
    <div className="auth-page" style={{ background: '#0A0A0F' }}>
      {/* Background */}
      <AuthBackdrop />

      <div className="auth-card" style={{ position: 'relative' }}>
        <button
          type="button"
          onClick={() => navigate('/')}
          className="auth-close"
          style={{ fontSize: '0' }}
        >
          <X className="w-4 h-4" />
        </button>

        <div className="auth-header">
          <div className="auth-icon w-16 h-16">
            <Sparkles className="w-8 h-8 text-white" />
          </div>
          <h1 className="auth-title">Create your account</h1>
          <p className="auth-subtitle">Join QuizGenius today</p>
        </div>

        {error && <div className="mb-4 p-3 bg-red-900/30 border border-red-500/50 text-red-400 text-sm rounded">{error}</div>}
        {success && <div className="mb-4 p-3 bg-green-900/30 border border-green-500/50 text-green-400 text-sm rounded">{success}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          <div>
            <label className="block text-sm font-medium text-[#94A3B8] mb-2">Full Name</label>
            <div className="relative">
              <UserPlus className="auth-field-icon absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5" />
              <input
                type="text"
                name="fullName"
                required
                value={formData.fullName}
                onChange={handleChange}
                className="premium-input pl-12"
                placeholder="John Doe"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#94A3B8] mb-2">Email</label>
            <div className="relative">
              <Mail className="auth-field-icon absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5" />
              <input
                type="email"
                name="email"
                required
                value={formData.email}
                onChange={handleChange}
                className="premium-input pl-12"
                placeholder="you@example.com"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#94A3B8] mb-2">Password</label>
            <div className="relative">
              <Lock className="auth-field-icon absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5" />
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                required
                value={formData.password}
                onChange={handleChange}
                className="premium-input pl-12 pr-12"
                placeholder="••••••••"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="auth-eye-toggle absolute right-3 top-1/2 -translate-y-1/2"
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#94A3B8] mb-2">Confirm Password</label>
            <div className="relative">
              <Lock className="auth-field-icon absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5" />
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                name="confirmPassword"
                required
                value={formData.confirmPassword}
                onChange={handleChange}
                className="premium-input pl-12 pr-12"
                placeholder="••••••••"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="auth-eye-toggle absolute right-3 top-1/2 -translate-y-1/2"
              >
                {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#94A3B8] mb-2">I am a</label>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => handleRoleSelect('student')}
                aria-pressed={formData.role === 'student'}
                className={`auth-role ${formData.role === 'student' ? 'auth-role-active' : ''}`}
              >
                Student
              </button>
              <button
                type="button"
                onClick={() => handleRoleSelect('teacher')}
                aria-pressed={formData.role === 'teacher'}
                className={`auth-role ${formData.role === 'teacher' ? 'auth-role-active' : ''}`}
              >
                Teacher
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="btn-premium-primary"
          >
            Create Account
          </button>
        </form>

        <div className="auth-bottom">
          <p className="text-[#94A3B8]">
            Already have an account?{' '}
            <Link to="/login" className="auth-link">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
