import { motion } from 'framer-motion'
import PricingPlans from '../components/PricingPlans'

const faqs = [
  {
    question: 'What file formats are supported?',
    answer: 'QuizGenius currently supports PDF files only. We are working on adding support for Word documents and PowerPoint presentations in the near future.',
  },
  {
    question: 'How accurate are the AI-generated questions?',
    answer: 'Our multi-agent system achieves 98% accuracy by using four specialized agents that validate each other\'s work. Each question is reviewed for relevance, clarity, and correctness.',
  },
  {
    question: 'Can I edit the generated questions?',
    answer: 'Absolutely! All plans include full editing capabilities. You can modify, delete, or add new questions to any quiz after generation.',
  },
  {
    question: 'Is there a limit on how many students can take my quizzes?',
    answer: 'The Free plan has no student limits but limited quiz creation. Pro and Institution plans support unlimited student attempts.',
  },
  {
    question: 'Can I cancel my subscription anytime?',
    answer: 'Yes, you can cancel your subscription at any time. Your access will continue until the end of your billing period.',
  },
]

export default function Pricing() {
  const featureRows = [
    ['PDF Uploads', '3/month', 'Unlimited', 'Unlimited'],
    ['Questions per Quiz', '10 max', '50 max', '100 max'],
    ['Question Bank', 'Not Included', '✓', '✓'],
    ['Analytics', 'Basic', 'Advanced', 'Unlimited'],
    ['Custom Branding', 'Not Included', '✓', '✓'],
    ['Teacher Accounts', '1', '1', '20'],
    ['API Access', 'Not Included', 'Not Included', '✓'],
    ['Support', 'Email', 'Priority', 'Dedicated'],
  ]

  return (
    <div className="min-h-screen" style={{ background: '#0A0A0F' }}>
      {/* Pricing Plans */}
      <PricingPlans />

      {/* Feature Comparison Table */}
      <section className="py-20 relative overflow-hidden" style={{ background: '#0A0A0F' }}>
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-80 h-80 bg-[#6366F1] rounded-full mix-blend-multiply filter blur-[100px] opacity-8 animate-orb-float"></div>
          <div className="absolute bottom-1/3 right-1/4 w-72 h-72 bg-[#06B6D4] rounded-full mix-blend-multiply filter blur-[90px] opacity-6 animate-orb-float" style={{ animationDelay: '3s' }}></div>
        </div>

        <div className="relative max-w-6xl mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-10"
          >
            <span className="inline-block px-4 py-1.5 bg-white/5 border border-white/10 rounded-full text-sm font-medium text-[#818CF8] mb-4">
              Compare Plans
            </span>
            <h2 className="text-h2 font-bold text-white mb-3">
              Find the perfect plan for your <span className="bg-gradient-to-r from-[#6366F1] to-cyan-400 bg-clip-text text-transparent">teaching needs</span>
            </h2>
            <p className="text-body text-[#94A3B8] max-w-2xl mx-auto">
              Scale as you grow with flexible plans designed for educators at every stage.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="overflow-x-auto rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-2xl shadow-[0_0_40px_rgba(99,102,241,0.08),0_20px_60px_rgba(0,0,0,0.3)]"
          >
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/8">
                  <th className="text-left px-8 py-5 text-sm font-semibold text-white">Feature</th>
                  <th className="text-center px-6 py-5 text-sm font-semibold text-[#94A3B8]">Free</th>
                  <th className="text-center px-6 py-5 text-sm font-semibold text-[#64748B]">Pro</th>
                  <th className="text-center px-6 py-5 text-sm font-semibold text-[#94A3B8]">Institution</th>
                </tr>
              </thead>
              <tbody>
                {featureRows.map((row, idx) => {
                  const isEven = idx % 2 === 0
                  const isProIncluded = row[2] === '✓'
                  return (
                    <tr
                      key={idx}
                      className={[
                        'border-b border-white/[0.04] last:border-0',
                        'hover:bg-white/[0.04] transition-all duration-300',
                        isEven ? 'bg-white/[0.01]' : 'bg-transparent',
                      ].join(' ')}
                    >
                      <td className="px-8 py-5 text-sm font-medium text-white">{row[0]}</td>
                      <td className="px-6 py-5 text-center text-sm text-[#64748B]">{row[1]}</td>
                      <td
                        className={[
                          'px-6 py-5 text-center text-sm',
                          isProIncluded ? 'font-semibold text-white' : 'text-[#475569]',
                        ].join(' ')}
                        style={isProIncluded ? { backgroundColor: 'rgba(99,102,241,0.06)' } : undefined}
                      >
                        {row[2]}
                      </td>
                      <td className="px-6 py-5 text-center text-sm text-[#64748B]">{row[3]}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </motion.div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-20" style={{ background: '#0A0A0F' }}>
        <div className="max-w-3xl mx-auto px-4">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-h2 font-bold text-white text-center mb-12"
          >
            Frequently Asked Questions
          </motion.h2>

          <div className="space-y-4">
            {faqs.map((faq, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                className="faq-item"
              >
                <details className="group">
                  <summary className="flex items-center justify-between cursor-pointer">
                    <h3 className="text-lg font-semibold text-white">
                      {faq.question}
                    </h3>
                  </summary>
                  <div className="text-[#94A3B8] leading-relaxed">
                    {faq.answer}
                  </div>
                </details>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}