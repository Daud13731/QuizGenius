import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Brain, FileText, Sparkles, BarChart3, Database, CheckCircle, ArrowRight, Zap, Users, Play, ShieldCheck, Check, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import PricingPlans from '../components/PricingPlans'

export default function Home() {
  const features = [
    {
      icon: <FileText className="w-6 h-6" />,
      title: 'PDF Upload & Parsing',
      description: 'Upload any PDF document and our AI extracts text, images, and key concepts automatically.',
    },
    {
      icon: <Sparkles className="w-6 h-6" />,
      title: 'Multi-Agent Quiz Generation',
      description: 'Four specialized AI agents work together to create high-quality, validated MCQs.',
    },
    {
      icon: <Zap className="w-6 h-6" />,
      title: 'Adjustable Difficulty',
      description: 'Generate quizzes at easy, medium, or hard difficulty levels tailored to your needs.',
    },
    {
      icon: <CheckCircle className="w-6 h-6" />,
      title: 'Instant Scoring & Feedback',
      description: 'Get immediate results with detailed explanations for every question.',
    },
    {
      icon: <BarChart3 className="w-6 h-6" />,
      title: 'Teacher Analytics Dashboard',
      description: 'Track student performance, quiz attempts, and learning outcomes with beautiful charts.',
    },
    {
      icon: <Database className="w-6 h-6" />,
      title: 'Question Bank',
      description: 'Build and manage a reusable question bank across multiple quizzes and classes.',
    },
  ]

  const steps = [
    { num: 1, title: 'Upload PDF', desc: 'Drag & drop your lecture notes or textbook chapters.', icon: <FileText className="w-6 h-6" /> },
    { num: 2, title: 'AI Agents Analyze', desc: 'Our multi-agent system reads and processes the content.', icon: <Sparkles className="w-6 h-6" /> },
    { num: 3, title: 'Quiz Generated', desc: 'A complete MCQ quiz is created in seconds.', icon: <CheckCircle className="w-6 h-6" /> },
    { num: 4, title: 'Students Attempt', desc: 'Share the quiz and track performance.', icon: <Users className="w-6 h-6" /> },
  ]

  const demoAnswers = [
    { id: 'a', letter: 'A', text: 'Generate AI-powered quizzes from learning material', correct: true },
    { id: 'b', letter: 'B', text: 'Edit videos automatically', correct: false },
    { id: 'c', letter: 'C', text: 'Build mobile games', correct: false },
    { id: 'd', letter: 'D', text: 'Create social media advertisements', correct: false },
  ]

  const [showDemo, setShowDemo] = useState(false)
  const [demoChoice, setDemoChoice] = useState<string | null>(null)
  const [demoAnchor, setDemoAnchor] = useState<{ top: number; left: number } | null>(null)
  const demoButtonRef = useRef<HTMLButtonElement>(null)
  const demoPanelRef = useRef<HTMLDivElement>(null)

  const demoAnswered = demoChoice !== null
  const demoIsCorrect = demoAnswers.some((answer) => answer.id === demoChoice && answer.correct)

  const openDemo = () => {
    const rect = demoButtonRef.current?.getBoundingClientRect()
    setDemoAnchor(rect ? { top: rect.bottom + 14, left: rect.left } : null)
    setShowDemo(true)
  }

  const closeDemo = () => {
    setShowDemo(false)
    setDemoChoice(null)
  }

  const handleDemoAnswer = (id: string) => {
    if (demoAnswered) return
    setDemoChoice(id)
  }

  const resetDemo = () => {
    setDemoChoice(null)
  }

  // Keep the demo anchored to the button without covering the viewport
  useLayoutEffect(() => {
    if (!showDemo) return

    const place = () => {
      const button = demoButtonRef.current
      const panel = demoPanelRef.current
      if (!button || !panel) return

      const rect = button.getBoundingClientRect()
      const viewportWidth = window.innerWidth
      const viewportHeight = window.innerHeight
      const edge = 16
      const gap = 14
      const width = Math.min(400, viewportWidth - edge * 2)
      const height = panel.offsetHeight

      const left = Math.max(edge, Math.min(rect.left, viewportWidth - width - edge))
      const roomBelow = viewportHeight - rect.bottom - gap - edge
      const roomAbove = rect.top - gap - edge
      const placeBelow = height <= roomBelow || roomBelow >= roomAbove

      panel.style.width = `${width}px`
      panel.style.left = `${left}px`
      panel.style.top = placeBelow
        ? `${rect.bottom + gap}px`
        : `${Math.max(edge, rect.top - height - gap)}px`
      panel.style.maxHeight = `${Math.max(200, placeBelow ? roomBelow : roomAbove)}px`
    }

    place()
    window.addEventListener('scroll', place, true)
    window.addEventListener('resize', place)
    return () => {
      window.removeEventListener('scroll', place, true)
      window.removeEventListener('resize', place)
    }
  }, [showDemo, demoAnswered])

  useEffect(() => {
    if (!showDemo) return

    const handlePointerDown = (event: MouseEvent) => {
      const target = event.target as Node
      const insideButton = demoButtonRef.current?.contains(target)
      const insidePanel = demoPanelRef.current?.contains(target)
      if (!insideButton && !insidePanel) closeDemo()
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeDemo()
    }

    document.addEventListener('mousedown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [showDemo])


  return (
    <div className="overflow-hidden">
      <section className="relative overflow-hidden" style={{ background: '#0A0A0F' }}>
        {/* Background Grid */}
        <div className="hero-grid-bg" />

        {/* Background Orbs */}
        <div className="hero-orb hero-orb-1" aria-hidden="true" />
        <div className="hero-orb hero-orb-2" aria-hidden="true" />
        <div className="hero-orb hero-orb-3" aria-hidden="true" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 lg:pt-4 pb-20">
          <div className="grid lg:grid-cols-2 gap-20 items-center">
            {/* Left Content */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
              className="relative z-10"
            >
              {/* Badge */}
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.1, duration: 0.5 }}
                className="hero-badge relative mb-8"
              >
                <span className="badge-icon">
                  <Sparkles className="w-2.5 h-2.5" />
                </span>
                Powered by Agentic AI
              </motion.div>

              {/* Main Headline */}
              <h1 className="hero-title mb-6">
                Transform Any PDF Into<br />
                <span className="gradient-highlight-strong">Smart AI-Powered</span>
                <br />
                <span className="gradient-highlight">Quizzes In Seconds</span>
              </h1>

              {/* Subtitle */}
              <p className="hero-subtitle mb-10">
                Upload lecture notes, study materials, research documents, or textbook chapters and let our advanced multi-agent AI analyze, validate, and generate high-quality quizzes instantly.
              </p>

              {/* CTA Buttons */}
              <div className="flex flex-col sm:flex-row gap-4">
                <Link
                  to="/register"
                  className="hero-cta-primary"
                >
                  Start Free
                  <ArrowRight className="w-5 h-5" />
                </Link>

                <div className="relative w-full sm:w-auto">
                  <button
                    ref={demoButtonRef}
                    type="button"
                    onClick={() => showDemo ? closeDemo() : openDemo()}
                    aria-expanded={showDemo}
                    className="hero-cta-secondary w-full sm:w-auto"
                  >
                    <Play className="w-5 h-5" />
                    Watch Demo
                  </button>
                </div>
              </div>

              {createPortal(
                <AnimatePresence>
                  {showDemo && (
                    <motion.div
                      key="demo-popover"
                      ref={demoPanelRef}
                      role="dialog"
                      aria-label="QuizGenius live quiz demo"
                      initial={{ opacity: 0, y: -8, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -8, scale: 0.97 }}
                      transition={{ duration: 0.18, ease: 'easeOut' }}
                      className="demo-popover"
                      style={{
                        top: demoAnchor?.top ?? 0,
                        left: demoAnchor?.left ?? 0,
                        visibility: demoAnchor ? 'visible' : 'hidden',
                      }}
                    >
                      <div className="relative flex items-start justify-between gap-3">
                        <span className="demo-popover-label">LIVE QUIZ DEMO</span>
                        <button
                          type="button"
                          onClick={closeDemo}
                          aria-label="Close quiz demo"
                          className="demo-popover-close"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <p className="relative mt-3 text-xs font-medium text-[#64748B]">Question 1 of 1</p>
                      <p className="relative mt-1.5 text-[15px] font-semibold leading-snug text-white">
                        What is the main purpose of QuizGenius?
                      </p>

                      <div className="relative mt-3 space-y-2">
                        {demoAnswers.map((answer) => {
                          const isSelected = demoChoice === answer.id
                          const isRevealed = demoAnswered && !isSelected && answer.correct
                          const stateClass = isSelected
                            ? (answer.correct ? 'is-correct' : 'is-wrong')
                            : (isRevealed ? 'is-reveal' : '')

                          return (
                            <button
                              key={answer.id}
                              type="button"
                              onClick={() => handleDemoAnswer(answer.id)}
                              className={`demo-answer ${stateClass}`}
                            >
                              <span className="demo-answer-letter">{answer.letter}</span>
                              <span className="demo-answer-text">{answer.text}</span>
                              {(isSelected || isRevealed) && (
                                <motion.span
                                  initial={{ opacity: 0, scale: 0.6 }}
                                  animate={{ opacity: 1, scale: 1 }}
                                  transition={{ duration: 0.2, ease: 'easeOut' }}
                                  className="demo-answer-icon"
                                >
                                  {answer.correct
                                    ? <Check className="w-3 h-3" />
                                    : <X className="w-3 h-3" />}
                                </motion.span>
                              )}
                            </button>
                          )
                        })}
                      </div>

                      <AnimatePresence>
                        {demoAnswered && (
                          <motion.div
                            key="demo-feedback"
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 6 }}
                            transition={{ duration: 0.2, ease: 'easeOut' }}
                            className={`demo-feedback ${demoIsCorrect ? 'is-correct' : 'is-wrong'}`}
                          >
                            <p className="flex items-center gap-2 text-sm font-semibold text-white">
                              <motion.span
                                initial={{ scale: 0.6, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                transition={{ duration: 0.25, ease: 'easeOut' }}
                                className="demo-feedback-icon"
                              >
                                {demoIsCorrect
                                  ? <Check className="w-3.5 h-3.5" />
                                  : <X className="w-3.5 h-3.5" />}
                              </motion.span>
                              {demoIsCorrect
                                ? '🎉 Correct! Great job.'
                                : 'Not quite — give it another try!'}
                            </p>
                            <p className="mt-1.5 text-xs leading-relaxed text-[#94A3B8]">
                              {demoIsCorrect
                                ? 'QuizGenius can turn your learning material into interactive quizzes in seconds.'
                                : 'Almost! The correct answer is highlighted above.'}
                            </p>

                            <div className="mt-3 flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                onClick={resetDemo}
                                className="demo-reset-btn"
                              >
                                Try Again
                              </button>
                              <Link
                                to="/register"
                                onClick={closeDemo}
                                className="demo-cta-btn"
                              >
                                Create Your Own Quiz
                                <ArrowRight className="w-3.5 h-3.5" />
                              </Link>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  )}
                </AnimatePresence>,
                document.body,
              )}

              {/* Trust Indicators */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5, duration: 0.6 }}
                className="trust-indicators"
              >
                <div className="trust-indicator">
                  <span className="check-icon">
                    <CheckCircle className="w-3 h-3" />
                  </span>
                  No Credit Card Required
                </div>
                <div className="trust-indicator">
                  <span className="check-icon">
                    <CheckCircle className="w-3 h-3" />
                  </span>
                  Instant Quiz Generation
                </div>
                <div className="trust-indicator">
                  <span className="check-icon">
                    <CheckCircle className="w-3 h-3" />
                  </span>
                  AI-Validated Questions
                </div>
              </motion.div>
            </motion.div>

            {/* Right - Premium AI Workflow Visualization */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1, delay: 0.3, ease: 'easeOut' }}
              className="relative hidden lg:block"
            >
              <div className="hero-visual-glow" />

              {/* Background Orbs for Visual */}
              <div className="visual-orb visual-orb-1" />
              <div className="visual-orb visual-orb-2" />
              <div className="visual-orb visual-orb-3" />

              {/* Floating Particles */}
              {[...Array(8)].map((_, i) => (
                <div
                  key={i}
                  className="particle"
                  style={{
                    left: `${15 + i * 12}%`,
                    bottom: `${10 + (i % 3) * 15}%`,
                    animationDelay: `${i * 1.5}s`,
                    animationDuration: `${8 + i * 0.5}s`,
                    width: `${3 + (i % 3)}px`,
                    height: `${3 + (i % 3)}px`,
                  }}
                />
              ))}

              {/* Connections SVG */}
              <svg className="workflow-connections" viewBox="0 0 500 480" preserveAspectRatio="xMidYMid meet">
                <defs>
                  <linearGradient id="workflowGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#6366F1" stopOpacity="0.6" />
                    <stop offset="50%" stopColor="#8B5CF6" stopOpacity="0.8" />
                    <stop offset="100%" stopColor="#06B6D4" stopOpacity="0.6" />
                  </linearGradient>
                  <filter id="glow">
                    <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
                    <feMerge>
                      <feMergeNode in="coloredBlur"/>
                      <feMergeNode in="SourceGraphic"/>
                    </feMerge>
                  </filter>
                </defs>

                {/* Connection lines between cards */}
                <path className="connection-line" d="M 90 100 Q 180 140 280 130" filter="url(#glow)" />
                <path className="connection-line" d="M 380 170 Q 350 250 250 290" filter="url(#glow)" />
                <path className="connection-line" d="M 180 310 Q 120 370 250 400" filter="url(#glow)" />
                <path className="connection-line" d="M 340 440 Q 400 380 380 300" filter="url(#glow)" />

                {/* Decorative dots */}
                <circle className="connection-dot" cx="90" cy="100" r="4" />
                <circle className="connection-dot" cx="380" cy="170" r="4" />
                <circle className="connection-dot" cx="180" cy="310" r="4" />
                <circle className="connection-dot" cx="340" cy="440" r="4" />
              </svg>

              {/* Central AI Core */}
              <div className="hero-ai-core">
                <div className="hero-ai-core-inner">
                  <Brain className="w-7 h-7 text-white" />
                </div>
              </div>

              {/* Step 1: PDF Upload */}
              <div className="workflow-card step-1">
                <div className="workflow-icon pdf-icon">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <div className="workflow-card-title">PDF Upload</div>
                  <div className="workflow-card-subtitle">Upload any document</div>
                </div>
              </div>

              {/* Step 2: AI Agents Processing */}
              <div className="workflow-card step-2">
                <div className="workflow-icon ai-icon">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <div className="workflow-card-title">AI Agents Processing</div>
                  <div className="workflow-card-subtitle">Analyzing content</div>
                </div>
              </div>

              {/* Step 3: Question Validation */}
              <div className="workflow-card step-3">
                <div className="workflow-icon validate-icon">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <div className="workflow-card-title">Question Validation</div>
                  <div className="workflow-card-subtitle">Quality assurance</div>
                </div>
              </div>

              {/* Step 4: Quiz Generated */}
              <div className="workflow-card step-4">
                <div className="workflow-icon quiz-icon">
                  <CheckCircle className="w-5 h-5" />
                </div>
                <div>
                  <div className="workflow-card-title">Quiz Generated</div>
                  <div className="workflow-card-subtitle">Ready to use</div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="section-dark py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-h2 font-bold text-white mb-4">
              Powerful <span className="bg-gradient-to-r from-[#6366F1] to-cyan-400 bg-clip-text text-transparent">Features</span>
            </h2>
            <p className="text-[#94A3B8] max-w-2xl mx-auto">
              Everything you need to create, manage, and deliver AI-powered quizzes
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                className="feature-card"
              >
                <div className="feature-card-icon text-[#818CF8] mb-6">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-semibold text-white mb-3">
                  {feature.title}
                </h3>
                <p className="text-[#94A3B8]">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="how-it-works-section section-darker py-16 md:py-24">
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Faint glow gradient behind the section title */}
          <div className="absolute left-1/2 -translate-x-1/2 top-6 w-[520px] h-[280px] rounded-full blur-[80px] pointer-events-none z-0"
            style={{ background: 'radial-gradient(circle, rgba(99,102,241,0.13) 0%, rgba(139,92,246,0.05) 50%, transparent 70%)' }}
          />

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-14 md:mb-16 relative z-10"
          >
            {/* Section label */}
            <div className="step-section-label">
              <Sparkles className="w-3.5 h-3.5 text-[#818cf8]" />
              How It Works
            </div>

            <h2 className="text-h2 font-bold text-white mb-4">
              From <span className="bg-gradient-to-r from-[#6366F1] via-[#8B5CF6] to-cyan-400 bg-clip-text text-transparent">PDF</span> to Quiz in 4 Steps
            </h2>
            <p className="text-[#94A3B8] max-w-md mx-auto text-sm md:text-base">
              Upload your document — our AI agents handle the rest, automatically.
            </p>
          </motion.div>

          {/* Steps grid */}
          <div className="grid md:grid-cols-4 gap-6 md:gap-8 relative">
            {/* ── Animated connector line (desktop only) ── */}
            <div className="step-connector" aria-hidden="true">
              <div className="step-connector-bg" />
              {/* spacer dots at each breakpoint */}
              <div className="step-connector-dot" style={{ left: '0%' }} />
              <div className="step-connector-dot" style={{ left: '33.33%' }} />
              <div className="step-connector-dot" style={{ left: '66.66%' }} />
              <div className="step-connector-dot" style={{ left: '100%' }} />
            </div>

            {steps.map((step, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ delay: idx * 0.12, duration: 0.55, ease: 'easeOut' }}
                className="relative flex flex-col items-center text-center"
              >
                <div className="step-card w-full">
                  {/* Subtle coloured glow halo behind the badge */}
                  <div className="step-card-glow" aria-hidden="true" />

                  {/* Step number badge */}
                  <div className="step-badge">
                    {step.num}
                  </div>

                  {/* Glassmorphism icon container */}
                  <div className="step-icon-wrap">
                    {React.cloneElement(step.icon as React.ReactElement, {
                      className: 'w-5 h-5 text-[#818cf8]',
                    })}
                  </div>

                  {/* Step title */}
                  <h3 className="text-base md:text-lg font-semibold text-white mb-2 leading-snug">
                    {step.title}
                  </h3>

                  {/* Step description */}
                  <p className="text-[#94A3B8] text-sm leading-relaxed max-w-[220px] mx-auto">
                    {step.desc}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>



       {/* Pricing Section */}
      <PricingPlans />



      {/* Join Quiz Section */}
      <section className="py-24 relative" style={{ background: '#0A0A0F' }}>
        <div className="max-w-3xl mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-h2 font-bold text-white mb-4">
              Have a <span className="bg-gradient-to-r from-[#6366F1] to-cyan-400 bg-clip-text text-transparent">Quiz Code</span>?
            </h2>
            <p className="text-[#94A3B8] mb-8">
              Enter the code shared by your teacher to join a quiz instantly.
            </p>
            <Link
              to="/quiz/join"
              className="inline-flex items-center justify-center px-10 py-4 bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] text-white font-semibold rounded-xl hover:brightness-110 hover:-translate-y-0.5 transition-all shadow-lg shadow-indigo-500/25"
            >
              Join a Quiz
              <ArrowRight className="ml-2 w-5 h-5" />
            </Link>
          </motion.div>
        </div>
      </section>
    </div>
  )
}