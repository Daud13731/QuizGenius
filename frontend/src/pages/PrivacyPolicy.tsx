import { motion } from 'framer-motion'

export default function PrivacyPolicy() {
  return (
    <div style={{ background: '#0A0A0F' }}>
      <section className="pt-32 pb-20" style={{ background: '#0A0A0F' }}>
        <div className="max-w-3xl mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h1 className="text-h1 font-bold text-white mb-4">
              Privacy <span className="bg-gradient-to-r from-[#6366F1] to-cyan-400 bg-clip-text text-transparent">Policy</span>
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
              <h2 className="text-xl font-semibold text-white mb-4">1. Information We Collect</h2>
              <p className="text-[#94A3B8] leading-relaxed">
                QuizGenius collects information you provide directly to us, including your name, email address, 
                and account credentials when you create an account. We also collect usage data, quiz responses, 
                and analytics to improve our services.
              </p>
            </div>

            <div className="glass-card p-8">
              <h2 className="text-xl font-semibold text-white mb-4">2. How We Use Your Information</h2>
              <p className="text-[#94A3B8] leading-relaxed">
                We use your information to provide, maintain, and improve our services, including generating 
                AI-powered quizzes, analyzing performance, and providing customer support. We may also use 
                your email to send important updates about your account.
              </p>
            </div>

            <div className="glass-card p-8">
              <h2 className="text-xl font-semibold text-white mb-4">3. Data Security</h2>
              <p className="text-[#94A3B8] leading-relaxed">
                We implement appropriate technical and organizational measures to protect your personal 
                information against unauthorized access, alteration, disclosure, or destruction. 
                All data is encrypted in transit and at rest.
              </p>
            </div>

            <div className="glass-card p-8">
              <h2 className="text-xl font-semibold text-white mb-4">4. Data Sharing</h2>
              <p className="text-[#94A3B8] leading-relaxed">
                We do not sell your personal information. We may share information with service 
                providers who assist us in operating our platform, under strict confidentiality obligations.
              </p>
            </div>

            <div className="glass-card p-8">
              <h2 className="text-xl font-semibold text-white mb-4">5. Your Rights</h2>
              <p className="text-[#94A3B8] leading-relaxed">
                You have the right to access, correct, or delete your personal information. You may also 
                opt out of certain data collection. Contact us at hello@quizgenius.com to exercise these rights.
              </p>
            </div>

            <div className="glass-card p-8">
              <h2 className="text-xl font-semibold text-white mb-4">6. Contact Us</h2>
              <p className="text-[#94A3B8] leading-relaxed">
                If you have questions about this Privacy Policy, please contact us at hello@quizgenius.com.
              </p>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  )
}