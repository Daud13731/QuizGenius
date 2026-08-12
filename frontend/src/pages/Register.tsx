import { useState, FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { UserPlus, Mail, Lock, Eye, EyeOff, Sparkles, X } from 'lucide-react'
import { getApiUrl } from '../utils/api'

interface FormData {
  fullName: string
  email: string
  password: string
  confirmPassword: string
  role: 'student' | 'teacher' | ''
  university: string
  rollNumber: string
  batch: string
  department: string
  subject: string
}

export default function Register() {
  const navigate = useNavigate()
  const [formData, setFormData] = useState<FormData>({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: '',
    university: '',
    rollNumber: '',
    batch: '',
    department: '',
    subject: '',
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
      university: formData.university,
      ...(formData.role === 'student'
        ? {
            roll_number: formData.rollNumber,
            batch: formData.batch,
          }
        : {
            department: formData.department,
            subject: formData.subject,
          }),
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
         const redirectPath = formData.role === 'teacher' ? '/teacher/dashboard' : '/student/dashboard'
         window.location.href = redirectPath
       }, 500)
     } catch (err: unknown) {
       const errorMessage = err instanceof Error ? err.message : 'An error occurred'
       setError(errorMessage)
     }
  }

  return (
    <div className="auth-page" style={{ background: '#0A0A0F' }}>
      {/* Gradient Orbs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="gradient-orb gradient-orb-purple w-[600px] h-[600px] -top-40 -left-40 animate-orb-float"></div>
        <div className="gradient-orb gradient-orb-cyan w-[500px] h-[500px] top-1/2 right-0 animate-orb-float" style={{ animationDelay: '-7s' }}></div>
      </div>

      <div className="auth-card" style={{ position: 'relative' }}>
        <button
          type="button"
          onClick={() => navigate('/')}
          className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full bg-[#1E1E29] hover:bg-[#2A2A3A] text-[#64748B] hover:text-white transition-all z-10"
          style={{ fontSize: '0' }}
        >
          <X className="w-4 h-4" />
        </button>

        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-indigo-500/20">
            <Sparkles className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white">Create your account</h1>
          <p className="text-[#94A3B8] mt-2">Join QuizGenius today</p>
        </div>

        {error && <div className="mb-4 p-3 bg-red-900/30 border border-red-500/50 text-red-400 text-sm rounded">{error}</div>}
        {success && <div className="mb-4 p-3 bg-green-900/30 border border-green-500/50 text-green-400 text-sm rounded">{success}</div>}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-[#94A3B8] mb-2">Full Name</label>
            <div className="relative">
              <UserPlus className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-[#64748B]" />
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
              <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-[#64748B]" />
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
              <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-[#64748B]" />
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
                className="absolute right-4 top-1/2 transform -translate-y-1/2 text-[#64748B] hover:text-white transition-colors"
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#94A3B8] mb-2">Confirm Password</label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-[#64748B]" />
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
                className="absolute right-4 top-1/2 transform -translate-y-1/2 text-[#64748B] hover:text-white transition-colors"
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
                className={`flex-1 py-3 px-4 rounded-xl border text-sm font-semibold transition-all ${
                  formData.role === 'student'
                    ? 'bg-[#6366F1] text-white border-[#6366F1]'
                    : 'bg-transparent text-white border-white/10 hover:border-indigo-500/50 hover:bg-indigo-500/10'
                }`}
              >
                Student
              </button>
              <button
                type="button"
                onClick={() => handleRoleSelect('teacher')}
                className={`flex-1 py-3 px-4 rounded-xl border text-sm font-semibold transition-all ${
                  formData.role === 'teacher'
                    ? 'bg-[#6366F1] text-white border-[#6366F1]'
                    : 'bg-transparent text-white border-white/10 hover:border-indigo-500/50 hover:bg-indigo-500/10'
                }`}
              >
                Teacher
              </button>
            </div>
          </div>

          {formData.role === 'student' && (
            <div className="space-y-4 animate-in fade-in slide-in-from-top-1 duration-200">
              <div>
                <label className="block text-sm font-medium text-[#94A3B8] mb-2">University</label>
                <div className="relative">
                  <input
                    type="text"
                    name="university"
                    required
                    value={formData.university}
                    onChange={handleChange}
                    className="premium-input"
                    placeholder="Your university name"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-[#94A3B8] mb-2">Roll Number</label>
                  <input
                    type="text"
                    name="rollNumber"
                    required
                    value={formData.rollNumber}
                    onChange={handleChange}
                    className="premium-input"
                    placeholder="e.g. 2024CS001"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#94A3B8] mb-2">Batch</label>
                  <input
                    type="text"
                    name="batch"
                    required
                    value={formData.batch}
                    onChange={handleChange}
                    className="premium-input"
                    placeholder="e.g. 2024"
                  />
                </div>
              </div>
            </div>
          )}

          {formData.role === 'teacher' && (
            <div className="space-y-4 animate-in fade-in slide-in-from-top-1 duration-200">
              <div>
                <label className="block text-sm font-medium text-[#94A3B8] mb-2">University</label>
                <div className="relative">
                  <input
                    type="text"
                    name="university"
                    required
                    value={formData.university}
                    onChange={handleChange}
                    className="premium-input"
                    placeholder="Your university name"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-[#94A3B8] mb-2">Department</label>
                  <input
                    type="text"
                    name="department"
                    required
                    value={formData.department}
                    onChange={handleChange}
                    className="premium-input"
                    placeholder="e.g. Computer Science"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#94A3B8] mb-2">Subject</label>
                  <input
                    type="text"
                    name="subject"
                    required
                    value={formData.subject}
                    onChange={handleChange}
                    className="premium-input"
                    placeholder="e.g. Mathematics"
                  />
                </div>
              </div>
            </div>
          )}

          <button
            type="submit"
            className="btn-premium-primary"
          >
            Create Account
          </button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-[#94A3B8]">
            Already have an account?{' '}
            <Link to="/login" className="text-[#818CF8] font-semibold hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
