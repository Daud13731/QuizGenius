import { FileText, Sparkles, Zap, CheckCircle, BarChart3, Database, Clock, Users, Shield, TrendingUp, Brain, Palette, Lightbulb, ArrowRight } from 'lucide-react'
import { motion } from 'framer-motion'

export default function Features() {
  const features = [
    {
      icon: <FileText className="w-7 h-7" />,
      title: 'PDF Upload & Parsing',
      description: 'Upload any PDF document and our AI automatically extracts text, images, and key concepts using advanced document parsing.',
      detailed: 'Our intelligent parser handles various PDF formats, including scanned documents. It preserves formatting, extracts tables, and identifies headers, bullet points, and numbered lists for accurate context.'
    },
    {
      icon: <Sparkles className="w-7 h-7" />,
      title: 'Multi-Agent Quiz Generation',
      description: 'Four specialized AI agents work together to create high-quality, validated MCQs with 98% accuracy.',
      detailed: 'The Document Analyst extracts content, the Question Generator creates diverse questions, the Quality Validator ensures accuracy, and the Difficulty Refiner adjusts complexity - all working in concert for optimal results.'
    },
    {
      icon: <Zap className="w-7 h-7" />,
      title: 'Adjustable Difficulty',
      description: 'Generate quizzes at easy, medium, hard, or mixed difficulty levels tailored to your needs.',
      detailed: 'Set difficulty based on Bloom\'s Taxonomy levels. Our AI analyzes text complexity, vocabulary, and concept depth to generate appropriate questions for your target audience.'
    },
    {
      icon: <CheckCircle className="w-7 h-7" />,
      title: 'Instant Scoring & Feedback',
      description: 'Get immediate results with detailed explanations for every question answered.',
      detailed: 'Students receive instant feedback with explanations for both correct and incorrect answers. This immediate reinforcement accelerates the learning process.'
    },
    {
      icon: <BarChart3 className="w-7 h-7" />,
      title: 'Teacher Analytics Dashboard',
      description: 'Track student performance, quiz attempts, and learning outcomes with beautiful charts.',
      detailed: 'Visualize class performance, identify struggling students, track improvement over time. Export reports for stakeholder meetings and parent conferences.'
    },
    {
      icon: <Database className="w-7 h-7" />,
      title: 'Question Bank',
      description: 'Build and manage a reusable question bank across multiple quizzes and classes.',
      detailed: 'Save generated questions to your personal bank. Reuse, edit, and organize questions by topic, difficulty, or class. Never create the same question twice.'
    },
    {
      icon: <Clock className="w-7 h-7" />,
      title: 'Timed Quizzes',
      description: 'Set time limits with countdown timers and automatic submission.',
      detailed: 'Configure time limits per quiz or per question. Students see remaining time, and submissions auto-submit when time expires. Great for exam simulations.'
    },
    {
      icon: <Users className="w-7 h-7" />,
      title: 'Class Management',
      description: 'Organize students into classes and manage multiple courses.',
      detailed: 'Create classes, enroll students, assign quizzes to specific groups. Track performance by class and identify learning gaps across your entire student body.'
    },
    {
      icon: <Shield className="w-7 h-7" />,
      title: 'Anti-Cheat Features',
      description: 'Shuffle questions and answers to prevent cheating during quizzes.',
      detailed: 'Enable question shuffling, answer shuffling, and random time limits. Students see questions in different orders, making it impossible to copy answers.'
    },
    {
      icon: <TrendingUp className="w-7 h-7" />,
      title: 'Progress Tracking',
      description: 'Monitor student progress over time with detailed analytics.',
      detailed: 'Track individual student improvement across multiple quizzes. Identify strengths and weaknesses by topic to personalize and improve learning outcomes.'
    },
    {
      icon: <Brain className="w-7 h-7" />,
      title: 'AI-Powered Insights',
      description: 'Get AI-generated insights about student performance and learning gaps.',
      detailed: 'Our AI analyzes patterns in student responses to suggest topics that need more attention. Get actionable recommendations for teaching.'
    },
    {
      icon: <Palette className="w-7 h-7" />,
      title: 'Custom Branding',
      description: 'Customize quizzes with your school or organization branding.',
      detailed: 'Add your logo, choose colors, and customize quiz appearance. Create a white-label experience that reflects your brand identity.'
    },
  ]

  return (
    <div style={{ background: '#0A0A0F' }}>
      {/* Hero */}
      <section className="pt-32 pb-20 relative overflow-hidden" style={{ background: '#0A0A0F' }}>
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="gradient-orb gradient-orb-purple w-[600px] h-[600px] -top-40 -left-40 animate-orb-float"></div>
          <div className="gradient-orb gradient-orb-cyan w-[500px] h-[500px] top-1/2 right-0 animate-orb-float" style={{ animationDelay: '-7s' }}></div>
        </div>

        <div className="relative max-w-4xl mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h1 className="text-h1 font-bold text-white mb-6">
              Powerful <span className="bg-gradient-to-r from-[#6366F1] to-cyan-400 bg-clip-text text-transparent">Features</span>
            </h1>
            <p className="text-lg text-[#94A3B8] max-w-2xl mx-auto">
              Everything you need to create, manage, and deliver AI-powered quizzes that engage students and save you time.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-20" style={{ background: '#0A0A0F' }}>
        <div className="max-w-6xl mx-auto px-4">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.05 }}
                className="feature-card group"
              >
                <div className="feature-card-icon text-[#818CF8] mb-4">
                  {feature.icon}
                </div>
                <h3 className="text-lg font-semibold text-white mb-2 group-hover:text-[#818CF8] transition-colors">
                  {feature.title}
                </h3>
                <p className="text-[#94A3B8] text-sm mb-3">
                  {feature.description}
                </p>
                <p className="text-[#64748B] text-sm">
                  {feature.detailed}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20" style={{ background: '#0D0D14' }}>
        <div className="max-w-4xl mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="cta-premium-card px-6 py-10 sm:px-12 sm:py-12"
          >
            <div className="cta-premium-grid" aria-hidden="true" />
            <div className="cta-bulb-glow" aria-hidden="true" />
            <Lightbulb className="absolute -top-8 -right-7 w-28 h-28 text-[#818CF8] opacity-[0.07] blur-[2px]" aria-hidden="true" />

            <div className="relative z-10">
              <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight mb-4">
                Ready to Get Started?
              </h2>
              <p className="text-[#94A3B8] max-w-xl mx-auto mb-9">
                Join thousands of educators who are saving time and improving learning outcomes.
              </p>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 sm:gap-4">
                <div className="w-full sm:w-[200px]">
                  <a
                    href="/register"
                    className="btn-premium-primary"
                  >
                    Start Free Trial
                    <ArrowRight className="w-4 h-4" />
                  </a>
                </div>
                <div className="w-full sm:w-[200px]">
                  <a
                    href="/pricing"
                    className="btn-premium-secondary w-full inline-flex items-center justify-center transition-all duration-200 hover:-translate-y-px hover:shadow-[0_10px_30px_-12px_rgba(99,102,241,0.45)]"
                  >
                    View Pricing
                  </a>
                </div>
              </div>

              <p className="text-xs text-[#64748B] mt-6">No credit card required</p>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  )
}