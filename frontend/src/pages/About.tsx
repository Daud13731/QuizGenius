import { GraduationCap, Sparkles, Zap, CheckCircle, Users } from 'lucide-react'
import { motion } from 'framer-motion'

export default function About() {
  const benefits = [
    {
      icon: <Zap className="w-5 h-5" />,
      title: 'Save Time',
      description: 'Create quizzes in minutes instead of preparing questions manually.',
    },
    {
      icon: <Sparkles className="w-5 h-5" />,
      title: 'AI-Powered Generation',
      description: 'Generate structured questions directly from learning material.',
    },
    {
      icon: <CheckCircle className="w-5 h-5" />,
      title: 'Question Validation',
      description: 'Use AI-assisted validation to improve question quality and consistency.',
    },
    {
      icon: <Users className="w-5 h-5" />,
      title: 'Simple Experience',
      description: 'Keep quiz creation and participation easy for teachers and students.',
    },
  ]

  return (
    <div style={{ background: '#0A0A0F' }}>
      {/* Hero */}
      <section className="pt-32 pb-20 relative overflow-hidden" style={{ background: '#0A0A0F' }}>
        {/* Gradient Orbs */}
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
            <div className="w-24 h-24 bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] rounded-full flex items-center justify-center mx-auto mb-8 shadow-lg shadow-indigo-500/20">
              <GraduationCap className="w-12 h-12 text-white" />
            </div>
            <h1 className="text-h1 font-bold text-white mb-6">
              About <span className="bg-gradient-to-r from-[#6366F1] to-cyan-400 bg-clip-text text-transparent">QuizGenius</span>
            </h1>
            <p className="text-lg text-[#94A3B8] max-w-2xl mx-auto leading-relaxed">
              We started QuizGenius because we were tired of spending hours creating quizzes for study groups.
              We knew there had to be a better way so we built it.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Why QuizGenius */}
      <section className="py-20" style={{ background: '#0A0A0F' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="text-h2 font-bold text-white mb-6">
                Why <span className="bg-gradient-to-r from-[#6366F1] to-cyan-400 bg-clip-text text-transparent">QuizGenius?</span>
              </h2>
              <p className="text-[#94A3B8] mb-6 leading-relaxed">
                QuizGenius was created to make quiz creation faster, smarter, and easier for educators. Instead of spending hours manually preparing questions, teachers can upload learning material and let our AI-powered system generate structured quizzes in seconds.
              </p>
              <p className="text-[#94A3B8] leading-relaxed">
                Our goal is to reduce repetitive work for educators while creating a simple and engaging assessment experience for students. QuizGenius combines automation, AI-assisted question generation, validation, and an easy-to-use interface in one platform.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="grid sm:grid-cols-2 gap-5"
            >
              {benefits.map((item, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.08, duration: 0.5 }}
                  className="benefit-card"
                >
                  <div className="benefit-card-icon">
                    {item.icon}
                  </div>
                  <h3 className="text-white font-semibold text-[15px] leading-snug mb-1.5">
                    {item.title}
                  </h3>
                  <p className="text-[#94A3B8] text-sm leading-relaxed">
                    {item.description}
                  </p>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>
    </div>
  )
}