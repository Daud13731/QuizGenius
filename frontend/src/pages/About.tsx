import { GraduationCap, Sparkles, Zap, Code2, CheckCircle, Linkedin, Lightbulb, BookOpen, Palette, Users, Rocket, Globe } from 'lucide-react'
import { motion } from 'framer-motion'

export default function About() {
  const timeline = [
    { year: '2023', event: 'Idea born at university hackathon' },
    { year: '2024 Q1', event: 'Extensive research on AI and education' },
    { year: '2024 Q2', event: 'UI/UX design and prototyping' },
    { year: '2024 Q3', event: 'Core development of multi-agent system' },
    { year: '2024 Q4', event: 'Rigorous testing with 500+ students' },
    { year: '2025', event: 'Public launch and scaling' },
  ]

  const team = [
    { initials: 'DK', name: 'Daud Khan', role: 'Founder & Lead Developer', linkedin: '#' },
    { initials: 'RM', name: 'Rayan Malik', role: 'Co-Founder & AI Specialist', linkedin: '#' },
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
              About <span className="bg-gradient-to-r from-[#6366F1] to-cyan-400 bg-clip-text text-transparent">Us</span>
            </h1>
            <p className="text-lg text-[#94A3B8] max-w-2xl mx-auto leading-relaxed">
              We started QuizGenius because we were tired of spending hours creating quizzes for study groups.
              We knew there had to be a better way so we built it.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Mission */}
      <section className="py-24" style={{ background: '#0A0A0F' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="text-h2 font-bold text-white mb-6">
                Our <span className="bg-gradient-to-r from-[#6366F1] to-cyan-400 bg-clip-text text-transparent">Mission</span>
              </h2>
              <p className="text-[#94A3B8] mb-6 leading-relaxed">
                Education should be efficient and effective. We believe that educators should spend their time teaching, not creating assessments. Our AI-powered platform automates the quiz creation process while maintaining high quality and pedagogical integrity.
              </p>
              <p className="text-[#94A3B8] leading-relaxed">
                By leveraging cutting-edge AI, we're making quality assessments accessible to every teacher, student, and institution regardless of size or budget.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="glass-card p-8"
            >
              <div className="space-y-6">
                {[
                  { icon: <Zap className="w-6 h-6" />, text: 'Save 10+ hours per week on quiz creation' },
                  { icon: <CheckCircle className="w-6 h-6" />, text: 'Ensure question quality with AI validation' },
                  { icon: <Sparkles className="w-6 h-6" />, text: 'Adapt difficulty to student level' },
                  { icon: <Code2 className="w-6 h-6" />, text: 'Integrate with any LMS via API' },
                ].map((item, idx) => (
                  <div key={idx} className="flex items-center space-x-4">
                    <div className="w-14 h-14 bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] text-white rounded-xl flex items-center justify-center flex-shrink-0">
                      {item.icon}
                    </div>
                    <span className="text-white font-medium">{item.text}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Timeline */}
      <section className="py-24" style={{ background: '#0D0D14' }}>
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-h2 font-bold text-white text-center mb-20"
          >
            Our <span className="bg-gradient-to-r from-[#6366F1] to-cyan-400 bg-clip-text text-transparent">Journey</span>
          </motion.h2>

          <div className="relative">
            {/* Central timeline line */}
            <div className="absolute left-8 md:left-1/2 top-0 bottom-0 w-px bg-gradient-to-b from-transparent via-[#6366F1]/30 to-transparent hidden sm:block" style={{ transform: 'translateX(-50%)' }}></div>

            <div className="space-y-8">
              {timeline.map((item, idx) => {
                const icons = [Lightbulb, BookOpen, Palette, Users, Rocket, Globe]
                const Icon = icons[idx] || Lightbulb
                const isEven = idx % 2 === 0
                return (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: idx * 0.1 }}
                    className={`relative flex items-center gap-6 md:gap-12 ${isEven ? 'md:flex-row-reverse' : ''}`}
                  >
                    {/* Timeline node */}
                    <div className="absolute left-0 md:left-1/2 w-16 h-16 bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-500/25 z-10" style={{ transform: 'translateX(-50%)' }}>
                      <Icon className="w-7 h-7 text-white" />
                    </div>

                    {/* Content card */}
                    <div className={`ml-24 md:ml-0 md:w-5/12 ${isEven ? 'md:text-right' : ''}`}>
                      <motion.div
                        whileHover={{ y: -2, scale: 1.01 }}
                        transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                        className="relative p-6 rounded-2xl overflow-hidden group transition-all duration-300"
                        style={{
                          background: 'rgba(255,255,255,0.03)',
                          backdropFilter: 'blur(20px)',
                          border: '1px solid rgba(255,255,255,0.08)',
                        }}
                      >
                        {/* Glow effect on hover */}
                        <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-[#6366F1]/0 to-[#8B5CF6]/0 opacity-0 group-hover:from-[#6366F1]/10 group-hover:to-[#8B5CF6]/10 group-hover:opacity-100 transition-all duration-500"></div>
                        
                        <span className="text-label text-[#818CF8] font-semibold tracking-wider">
                          {item.year}
                        </span>
                        <p className="text-white text-lg font-medium mt-2 leading-tight">{item.event}</p>
                      </motion.div>
                    </div>
                  </motion.div>
                )
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="py-24" style={{ background: '#0A0A0F' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-h2 font-bold text-white text-center mb-16"
          >
            Meet the <span className="bg-gradient-to-r from-[#6366F1] to-cyan-400 bg-clip-text text-transparent">Team</span>
          </motion.h2>

          <div className="grid md:grid-cols-2 gap-8 max-w-2xl mx-auto">
            {team.map((member, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                className="team-card"
              >
                <div className="relative">
                  <div className="team-avatar">
                    {member.initials}
                  </div>
                  <a
                    href={member.linkedin}
                    className="absolute -bottom-1 -right-1 w-8 h-8 bg-[#0077B5] rounded-full flex items-center justify-center shadow-md hover:scale-110 transition-transform"
                  >
                    <Linkedin className="w-4 h-4 text-white" />
                  </a>
                </div>
                <h3 className="text-lg font-semibold text-white mt-4">
                  {member.name}
                </h3>
                <p className="text-[#64748B]">{member.role}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}