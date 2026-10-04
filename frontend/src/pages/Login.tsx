import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Mail, Lock, Eye, EyeOff, Sparkles, X } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import AuthBackdrop from '../components/AuthBackdrop'
import { motion } from 'framer-motion'

export default function Login() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const { login, isLoading } = useAuth()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    await login(email, password)
  }

  return (
    <div className="auth-page" style={{ background: '#0A0A0F' }}>
      {/* Background */}
      <AuthBackdrop />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="auth-card"
        style={{ position: 'relative' }}
      >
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
          <h1 className="auth-title">Welcome back</h1>
          <p className="auth-subtitle">Sign in to your QuizGenius account</p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          <div>
            <label className="block text-sm font-medium text-[#94A3B8] mb-2">Email</label>
            <div className="relative">
              <Mail className="auth-field-icon absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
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
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="premium-input pl-12 pr-12"
                placeholder="••••••••"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="auth-eye-toggle absolute right-3 top-1/2 -translate-y-1/2"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="btn-premium-primary"
          >
            {isLoading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="auth-bottom">
          <p className="text-[#94A3B8]">
            Don't have an account?{' '}
            <Link to="/register" className="auth-link">
              Sign up free
            </Link>
          </p>
        </div>

      </motion.div>
    </div>
  )
}