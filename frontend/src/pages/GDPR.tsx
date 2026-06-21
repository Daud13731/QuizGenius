import { motion } from 'framer-motion'

export default function GDPR() {
  return (
    <div style={{ background: '#0A0A0F' }}>
      <section className="pt-32 pb-20" style={{ background: '#0A0A0F' }}>
        <div className="max-w-3xl mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h1 className="text-h1 font-bold text-white mb-4">
              GDPR <span className="bg-gradient-to-r from-[#6366F1] to-cyan-400 bg-clip-text text-transparent">Compliance</span>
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
              <h2 className="text-xl font-semibold text-white mb-4">Introduction</h2>
              <p className="text-[#94A3B8] leading-relaxed">
                QuizGenius is committed to protecting your personal data and complying with 
                the General Data Protection Regulation (GDPR). This page outlines your rights 
                and how we protect your data.
              </p>
            </div>

            <div className="glass-card p-8">
              <h2 className="text-xl font-semibold text-white mb-4">Data Controller</h2>
              <p className="text-[#94A3B8] leading-relaxed">
                QuizGenius is the data controller for processing your personal information. 
                Contact: hello@quizgenius.com
              </p>
            </div>

            <div className="glass-card p-8">
              <h2 className="text-xl font-semibold text-white mb-4">Your Rights Under GDPR</h2>
              <div className="space-y-4">
                <div>
                  <h3 className="font-medium text-white">Right to Access (Article 15)</h3>
                  <p className="text-[#94A3B8]">
                    You can request a copy of all personal data we hold about you.
                  </p>
                </div>
                <div>
                  <h3 className="font-medium text-white">Right to Rectification (Article 16)</h3>
                  <p className="text-[#94A3B8]">
                    You can correct inaccurate or incomplete personal data.
                  </p>
                </div>
                <div>
                  <h3 className="font-medium text-white">Right to Erasure (Article 17)</h3>
                  <p className="text-[#94A3B8]">
                    You can request deletion of your personal data ("right to be forgotten").
                  </p>
                </div>
                <div>
                  <h3 className="font-medium text-white">Right to Restriction (Article 18)</h3>
                  <p className="text-[#94A3B8]">
                    You can request restriction of processing in certain circumstances.
                  </p>
                </div>
                <div>
                  <h3 className="font-medium text-white">Right to Data Portability (Article 20)</h3>
                  <p className="text-[#94A3B8]">
                    You can receive your data in a structured, machine-readable format.
                  </p>
                </div>
              </div>
            </div>

            <div className="glass-card p-8">
              <h2 className="text-xl font-semibold text-white mb-4">Legal Basis for Processing</h2>
              <p className="text-[#94A3B8] leading-relaxed">
                We process your personal data based on: (a) your consent, (b) contract performance 
                (providing the service), and (c) our legitimate interests (service improvement).
              </p>
            </div>

            <div className="glass-card p-8">
              <h2 className="text-xl font-semibold text-white mb-4">Data Retention</h2>
              <p className="text-[#94A3B8] leading-relaxed">
                We retain your personal data only as long as necessary to provide our services. 
                Account data is deleted within 30 days of account closure request.
              </p>
            </div>

            <div className="glass-card p-8">
              <h2 className="text-xl font-semibold text-white mb-4">Data Transfers</h2>
              <p className="text-[#94A3B8] leading-relaxed">
                Your data may be transferred outside the EEA. We ensure adequate safeguards 
                are in place, including standard contractual clauses.
              </p>
            </div>

            <div className="glass-card p-8">
              <h2 className="text-xl font-semibold text-white mb-4">Your Right to Complain</h2>
              <p className="text-[#94A3B8] leading-relaxed">
                You have the right to lodge a complaint with your local data protection authority 
                if you believe we have violated GDPR. Contact us first at hello@quizgenius.com.
              </p>
            </div>

            <div className="glass-card p-8">
              <h2 className="text-xl font-semibold text-white mb-4">Exercising Your Rights</h2>
              <p className="text-[#94A3B8] leading-relaxed">
                To exercise any of your GDPR rights, contact us at hello@quizgenius.com. 
                We will respond within 30 days.
              </p>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  )
}