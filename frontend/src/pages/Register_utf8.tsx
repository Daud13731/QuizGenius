import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Mail, Lock, Eye, EyeOff, User, Sparkles, BookOpen, X } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import toast from 'react-hot-toast'
import { motion } from 'framer-motion'

export default function Register() {
  const navigate = useNavigate()
  const [formData, setFormData] = useState<{
    fullName: string
    email: string
    password: string
    confirmPassword: string
    role: 'teacher' | 'student'
    university: string
    department: string
    subject: string
    rollNumber: string
    batch: string
  }>({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'student',
    university: '',
    department: '',
    subject: '',
    rollNumber: '',
    batch: '',
  })
  const [showPassword, setShowPassword] = useState(false)
  const { register, isLoading } = useAuth()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (formData.password !== formData.confirmPassword) {
      toast.error('Passwords do not match')
      return
    }

    const data: any = {
      fullName: formData.fullName,
      email: formData.email,
      password: formData.password,
      role: formData.role,
    }

    if (formData.role === 'teacher') {
      if (!formData.university || !formData.department || !formData.subject) {
        toast.error('Please fill in all required fields')
        return
      }
      data.university = formData.university
      data.department = formData.department
      data.subject = formData.subject
    } else {
      if (!formData.rollNumber || !formData.batch || !formData.university) {
        toast.error('Please fill in all required fields')
        return
      }
      data.university = formData.university
      data.rollNumber = formData.rollNumber
      data.batch = formData.batch
    }

    await register(data)
  }

  return (
    <div className="auth-page" style={{ background: '#0A0A0F', minHeight: '100vh' }}>
      {/* Gradient Orbs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="gradient-orb gradient-orb-indigo w-[600px] h-[600px] -top-40 -right-40 animate-orb-float"></div>
        <div className="gradient-orb gradient-orb-purple w-[500px] h-[500px] top-1/2 left-0 animate-orb-float" style={{ animationDelay: '-7s' }}></div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="auth-card"
        style={{
          position: 'relative',
          padding: '20px',
          maxHeight: '95vh',
          overflowY: 'auto',
          margin: '20px',
        }}
      >
        <button
          type="button"
          onClick={() => navigate('/')}
          className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full bg-[#1E1E29] hover:bg-[#2A2A3A] text-[#64748B] hover:text-white transition-all z-10"
          style={{ fontSize: '0' }}
        >
          <X className="w-4 h-4" />
        </button>
        <div className="text-center mb-4">
          <div className="w-12 h-12 bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] rounded-xl flex items-center justify-center mx-auto mb-3 shadow-lg shadow-indigo-500/20">
            <Sparkles className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-xl font-bold text-white">Create your account</h1>
          <p className="text-[#94A3B8] mt-1 text-xs">Start creating AI-powered quizzes today</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-2">
          <div>
            <label className="block text-xs font-medium text-[#94A3B8] mb-1">Full Name</label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-[#64748B]" />
              <input
                type="text"
                required
                value={formData.fullName}
                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                className="premium-input pl-10 h-9 text-sm"
                placeholder="John Doe"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#94A3B8] mb-1">Email</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-[#64748B]" />
              <input
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="premium-input pl-10 h-9 text-sm"
                placeholder="you@example.com"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#94A3B8] mb-1">Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-[#64748B]" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="premium-input pl-10 pr-10 h-9 text-sm"
                placeholder="ƒ?›ƒ?›ƒ?›ƒ?›ƒ?›ƒ?›ƒ?›ƒ?›"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-[#64748B] hover:text-white transition-colors"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#94A3B8] mb-1">Confirm Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-[#64748B]" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={formData.confirmPassword}
                onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                className="premium-input pl-10 h-9 text-sm"
                placeholder="ƒ?›ƒ?›ƒ?›ƒ?›ƒ?›ƒ?›ƒ?›ƒ?›"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#94A3B8] mb-2">I am a:</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setFormData({ ...formData, role: 'student' })}
                className={`p-3 border-2 rounded-xl flex flex-col items-center transition-all ${formData.role === 'student' ? 'border-[#6366F1] bg-[#6366F1]/10' : 'border-white/10 hover:border-white/20'}`}
              >
                <BookOpen className={`w-5 h-5 mb-1.5 ${formData.role === 'student' ? 'text-[#818CF8]' : 'text-[#64748B]'}`} />
                <span className={`font-medium text-xs ${formData.role === 'student' ? 'text-[#818CF8]' : 'text-[#94A3B8]'}`}>Student</span>
              </button>
              <button
                type="button"
                onClick={() => setFormData({ ...formData, role: 'teacher' })}
                className={`p-3 border-2 rounded-xl flex flex-col items-center transition-all ${formData.role === 'teacher' ? 'border-[#6366F1] bg-[#6366F1]/10' : 'border-white/10 hover:border-white/20'}`}
              >
                <Sparkles className={`w-5 h-5 mb-1.5 ${formData.role === 'teacher' ? 'text-[#818CF8]' : 'text-[#64748B]'}`} />
                <span className={`font-medium text-xs ${formData.role === 'teacher' ? 'text-[#818CF8]' : 'text-[#94A3B8]'}`}>Teacher</span>
              </button>
            </div>
          </div>

          {formData.role === 'teacher' && (
            <>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-medium text-[#94A3B8] mb-1">University Name</label>
                  <input
                    type="text"
                    required
                    value={formData.university}
                    onChange={(e) => setFormData({ ...formData, university: e.target.value })}
                    className="premium-input h-9 text-sm w-full"
                    placeholder="University"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#94A3B8] mb-1">Department</label>
                  <input
                    type="text"
                    required
                    value={formData.department}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                    className="premium-input h-9 text-sm w-full"
                    placeholder="Department"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#94A3B8] mb-1">Subject Specialization</label>
                <input
                  type="text"
                  required
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  className="premium-input h-9 text-sm w-full"
                  placeholder="Subject"
                />
              </div>
            </>
          )}

          {formData.role === 'student' && (
            <>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-medium text-[#94A3B8] mb-1">University Name</label>
                  <input
                    type="text"
                    required
                    value={formData.university}
                    onChange={(e) => setFormData({ ...formData, university: e.target.value })}
                    className="premium-input h-9 text-sm w-full"
                    placeholder="University"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#94A3B8] mb-1">Roll Number</label>
                  <input
                    type="text"
                    required
                    value={formData.rollNumber}
                    onChange={(e) => setFormData({ ...formData, rollNumber: e.target.value })}
                    className="premium-input h-9 text-sm w-full"
                    placeholder="Roll Number"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#94A3B8] mb-1">Class/Batch</label>
                <input
                  type="text"
                  required
                  value={formData.batch}
                  onChange={(e) => setFormData({ ...formData, batch: e.target.value })}
                  className="premium-input h-9 text-sm w-full"
                  placeholder="e.g. BSCS-6A"
                />
              </div>
            </>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="btn-premium-primary mt-3 text-sm h-9"
          >
            {isLoading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <div className="mt-4 text-center">
          <p className="text-[#94A3B8] text-xs">
            Already have an account?{' '}
            <Link to="/login" className="text-[#818CF8] font-semibold hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  )
}
