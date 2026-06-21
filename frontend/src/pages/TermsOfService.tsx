import { motion } from 'framer-motion'

export default function TermsOfService() {
  return (
    <div style={{ background: '#0A0A0F' }}>
      <section className="pt-32 pb-20" style={{ background: '#0A0A0F' }}>
        <div className="max-w-3xl mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h1 className="text-h1 font-bold text-white mb-4">
              Terms of <span className="bg-gradient-to-r from-[#6366F1] to-cyan-400 bg-clip-text text-transparent">Service</span>
            </h1>
            <p className="text-[#64748B] mb-8">Last updated: April 2025</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="space-y-8"
          >
            <div className="glass-card p-8">
              <h2 className="text-xl font-semibold text-white mb-4">1. Acceptance of Terms</h2>
              <p className="text-[#94A3B8] leading-relaxed">
                By accessing and using QuizGenius, you accept and agree to be bound by the 
                terms and provisions of this agreement. If you do not agree to these terms, please 
                do not use our service.
              </p>
            </div>

            <div className="glass-card p-8">
              <h2 className="text-xl font-semibold text-white mb-4">2. Use License</h2>
              <p className="text-[#94A3B8] leading-relaxed">
                QuizGenius grants you a limited, non-exclusive, non-transferable license to use 
                our service for personal and educational purposes. You may not reproduce, 
                distribute, or modify any content without our written permission.
              </p>
            </div>

            <div className="glass-card p-8">
              <h2 className="text-xl font-semibold text-white mb-4">3. User Accounts</h2>
              <p className="text-[#94A3B8] leading-relaxed">
                You are responsible for maintaining the confidentiality of your account credentials 
                and for all activities under your account. You agree to notify us immediately 
                of any unauthorized use.
              </p>
            </div>

            <div className="glass-card p-8">
              <h2 className="text-xl font-semibold text-white mb-4">4. Prohibited Conduct</h2>
              <p className="text-[#94A3B8] leading-relaxed">
                You agree not to: (a) violate any laws, (b) infringe on intellectual property rights, 
                (c) upload malicious content, (d) attempt to gain unauthorized access to our systems, 
                or (e) engage in any activity that harms QuizGenius or its users.
              </p>
            </div>

            <div className="glass-card p-8">
              <h2 className="text-xl font-semibold text-white mb-4">5. Intellectual Property</h2>
              <p className="text-[#94A3B8] leading-relaxed">
                The QuizGenius service, including all content, features, and functionality, is owned 
                by QuizGenius and is protected by copyright, trademark, and other laws.
              </p>
            </div>

            <div className="glass-card p-8">
              <h2 className="text-xl font-semibold text-white mb-4">6. Limitation of Liability</h2>
              <p className="text-[#94A3B8] leading-relaxed">
                QuizGenius shall not be liable for any indirect, incidental, special, or 
                consequential damages arising out of your use of our service.
              </p>
            </div>

            <div className="glass-card p-8">
              <h2 className="text-xl font-semibold text-white mb-4">7. Changes to Terms</h2>
              <p className="text-[#94A3B8] leading-relaxed">
                We may modify these terms at any time. Your continued use of QuizGenius after 
                changes constitutes acceptance of the new terms.
              </p>
            </div>

            <div className="glass-card p-8">
              <h2 className="text-xl font-semibold text-white mb-4">8. Contact</h2>
              <p className="text-[#94A3B8] leading-relaxed">
                For questions about these Terms of Service, contact us at hello@quizgenius.com.
              </p>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  )
}