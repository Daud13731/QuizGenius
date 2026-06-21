import { motion } from 'framer-motion'

export default function CookiePolicy() {
  return (
    <div style={{ background: '#0A0A0F' }}>
      <section className="pt-32 pb-20" style={{ background: '#0A0A0F' }}>
        <div className="max-w-3xl mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h1 className="text-h1 font-bold text-white mb-4">
              Cookie <span className="bg-gradient-to-r from-[#6366F1] to-cyan-400 bg-clip-text text-transparent">Policy</span>
            </h1>
            <p className="text-[#64748B] mb-8">Last updated: April 2026</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="space-y-8"
          >
            <div className="glass-card p-8">
              <h2 className="text-xl font-semibold text-white mb-4">What Are Cookies</h2>
              <p className="text-[#94A3B8] leading-relaxed">
                Cookies are small text files that are placed on your device when you visit websites. 
                They help remember your preferences and improve your browsing experience.
              </p>
            </div>

            <div className="glass-card p-8">
              <h2 className="text-xl font-semibold text-white mb-4">How We Use Cookies</h2>
              <p className="text-[#94A3B8] leading-relaxed mb-4">
                QuizGenius uses cookies for:
              </p>
              <ul className="text-[#94A3B8] space-y-2 list-disc list-inside">
                <li>Essential cookies - required for account authentication and service operation</li>
                <li>Analytical cookies - to understand how users interact with our service</li>
                <li>Functional cookies - to remember your preferences</li>
              </ul>
            </div>

            <div className="glass-card p-8">
              <h2 className="text-xl font-semibold text-white mb-4">Types of Cookies We Use</h2>
              <div className="space-y-4">
                <div>
                  <h3 className="font-medium text-white mb-2">Essential Cookies</h3>
                  <p className="text-[#94A3B8]">
                    Required for login and core functionality. Cannot be disabled.
                  </p>
                </div>
                <div>
                  <h3 className="font-medium text-white mb-2">Analytics Cookies</h3>
                  <p className="text-[#94A3B8]">
                    Help us understand how visitors interact with our website.
                  </p>
                </div>
              </div>
            </div>

            <div className="glass-card p-8">
              <h2 className="text-xl font-semibold text-white mb-4">Managing Cookies</h2>
              <p className="text-[#94A3B8] leading-relaxed mb-4">
                You can control or delete cookies through your browser settings:
              </p>
              <ul className="text-[#94A3B8] space-y-2 list-disc list-inside">
                <li>Chrome: Settings → Privacy → Cookies</li>
                <li>Firefox: Options → Privacy → Cookies</li>
                <li>Safari: Preferences → Privacy</li>
              </ul>
            </div>

            <div className="glass-card p-8">
              <h2 className="text-xl font-semibold text-white mb-4">Third-Party Cookies</h2>
              <p className="text-[#94A3B8] leading-relaxed">
                We may use third-party services that set their own cookies. We do not control 
                these cookies. Please refer to the third-party privacy policies for more information.
              </p>
            </div>

            <div className="glass-card p-8">
              <h2 className="text-xl font-semibold text-white mb-4">Contact</h2>
              <p className="text-[#94A3B8] leading-relaxed">
                For questions about this Cookie Policy, contact us at hello@quizgenius.com.
              </p>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  )
}