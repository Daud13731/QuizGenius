import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { CheckCircle2, Home, Laptop } from 'lucide-react'
import AuthBackdrop from '../components/AuthBackdrop'
import QuizGeniusLogo from '../components/QuizGeniusLogo'
import { useAuth } from '../contexts/AuthContext'

/**
 * Mobile-only notice shown after a successful sign-in/sign-up (and whenever a signed-in
 * mobile user opens a dashboard URL directly).
 *
 * The account and session stay fully intact - only the dashboard hand-off is replaced by
 * this screen, so signing in later from a laptop or desktop goes straight to the correct
 * dashboard. Laptop/desktop never renders this component.
 */
export default function MobileNotice() {
  const navigate = useNavigate()
  const { user } = useAuth()

  return (
    // Fixed full-screen layer. It also covers the app chrome (the Navbar is z-60) when the
    // notice stands in for a dashboard route, and `overscroll-contain` stops the page
    // behind it from scrolling.
    <div
      className="fixed inset-0 overflow-y-auto overscroll-contain"
      style={{ background: '#0A0A0F', zIndex: 70 }}
    >
      <div className="relative flex min-h-full items-center justify-center px-5 py-10">
        <AuthBackdrop />

        <motion.main
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: 'easeOut' }}
          aria-labelledby="mobile-notice-title"
          className="auth-card relative flex flex-col items-center text-center"
        >
          <QuizGeniusLogo />

          {/* Laptop illustration */}
          <div className="relative mt-9 flex h-24 w-24 items-center justify-center">
            <span
              aria-hidden="true"
              className="absolute inset-0 rounded-full blur-2xl"
              style={{ background: 'radial-gradient(circle, rgba(139,92,246,0.55) 0%, transparent 70%)' }}
            />
            <span
              aria-hidden="true"
              className="relative flex h-24 w-24 items-center justify-center rounded-3xl"
              style={{
                background: 'linear-gradient(140deg, #6366F1 0%, #7C5CF0 55%, #8B5CF6 100%)',
                boxShadow:
                  '0 18px 44px -16px rgba(99,102,241,0.9), inset 0 1px 0 rgba(255,255,255,0.28)',
              }}
            >
              <Laptop className="h-11 w-11 text-white" strokeWidth={1.5} />
            </span>
          </div>

          <span className="premium-badge mt-8">Laptop or desktop recommended</span>

          <h1
            id="mobile-notice-title"
            className="mt-4 text-[22px] font-bold leading-snug tracking-[-0.02em] text-white"
          >
            QuizGenius works best on desktop
          </h1>

          <p className="mt-3 text-[15px] leading-relaxed text-[#94A3B8]">
            For the complete QuizGenius experience and access to all features, please use a
            laptop or desktop computer.
          </p>

          {/* Confirms the account survived this screen. The slot keeps a fixed height so
              the copy above never shifts once the signed-in user resolves. */}
          <div className="mt-5 flex h-6 w-full items-center justify-center">
            {user && (
              <span className="max-w-full truncate rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] text-[#64748B]">
                Signed in as <span className="text-[#94A3B8]">{user.email}</span>
              </span>
            )}
          </div>

          <div className="mt-5 flex w-full items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-left">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" aria-hidden="true" />
            <p className="text-[13px] leading-relaxed text-[#CBD5E1]">
              Your account is ready. Simply sign in from your computer to continue.
            </p>
          </div>

          <button type="button" onClick={() => navigate('/')} className="btn-premium-primary mt-7">
            <Home className="h-4 w-4" aria-hidden="true" />
            Back to Home
          </button>
        </motion.main>
      </div>
    </div>
  )
}