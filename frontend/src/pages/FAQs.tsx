import { motion } from 'framer-motion';

export default function FAQs() {
  return (
    <div style={{ background: '#0A0A0F' }}>
      <section className="pt-32 pb-20" style={{ background: '#0A0A0F' }}>
        <div className="max-w-3xl mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h1 className="text-h1 font-bold text-white mb-4">
              Frequently <span className="bg-gradient-to-r from-[#6366F1] to-cyan-400 bg-clip-text text-transparent">Asked Questions</span>
            </h1>
            <p className="text-[#64748B] mb-8">Last updated: April 2026</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="space-y-8"
          >
            {/* Getting Started */}
            <div className="glass-card p-8">
              <h2 className="text-xl font-semibold text-white mb-4">How do I get started with QuizGenius?</h2>
              <p className="text-[#94A3B8] leading-relaxed">
                Getting started with QuizGenius is simple! Just sign up for a free account, upload your PDF lecture notes or textbook chapters, and our AI agents will automatically generate quizzes for you. You can then share these quizzes with your students via link or LMS integration.
              </p>
            </div>

            {/* File Formats */}
            <div className="glass-card p-8">
              <h2 className="text-xl font-semibold text-white mb-4">What file formats does QuizGenius support?</h2>
              <p className="text-[#94A3B8] leading-relaxed">
                QuizGenius supports standard PDF files (.pdf) up to 50MB in size. This includes text-based PDFs, scanned documents, and image-based PDFs. Our OCR technology can extract text from scanned pages for processing.
              </p>
            </div>

            {/* Quiz Types */}
            <div className="glass-card p-8">
              <h2 className="text-xl font-semibold text-white mb-4">What types of questions does QuizGenius generate?</h2>
              <p className="text-[#94A3B8] leading-relaxed">
                QuizGenius currently generates multiple-choice questions (MCQs) with four options each, including one correct answer and three distractors. Each question comes with a detailed explanation to help students understand the reasoning behind the correct answer.
              </p>
            </div>

            {/* Difficulty Levels */}
            <div className="glass-card p-8">
              <h2 className="text-xl font-semibold text-white mb-4">Can I adjust the difficulty of the generated quizzes?</h2>
              <p className="text-[#94A3B8] leading-relaxed">
                Yes! You can choose from Easy, Medium, or Hard difficulty levels based on Bloom's taxonomy and content complexity. This allows you to tailor the quiz difficulty to your students' grade level and subject matter.
              </p>
            </div>

            {/* Student Access */}
            <div className="glass-card p-8">
              <h2 className="text-xl font-semibold text-white mb-4">How do students access the quizzes?</h2>
              <p className="text-[#94A3B8] leading-relaxed">
                Students can access quizzes through a shared link or via LMS integration if your institution supports it. Each quiz provides instant feedback with detailed explanations for every question, helping students learn from their mistakes.
              </p>
            </div>

            {/* Data Security */}
            <div className="glass-card p-8">
              <h2 className="text-xl font-semibold text-white mb-4">Is my data secure with QuizGenius?</h2>
              <p className="text-[#94A3B8] leading-relaxed">
                Absolutely! We take data security seriously. All data is encrypted in transit and at rest, and we comply with GDPR and other data protection regulations. We never sell your personal information to third parties.
              </p>
            </div>

            {/* Pricing */}
            <div className="glass-card p-8">
              <h2 className="text-xl font-semibold text-white mb-4">What are the pricing options for QuizGenius?</h2>
              <p className="text-[#94A3B8] leading-relaxed">
                QuizGenius offers a free tier for basic usage, with premium plans available for educators and institutions needing advanced features, higher usage limits, and priority support. Visit our pricing page for detailed information.
              </p>
            </div>

            {/* Support */}
            <div className="glass-card p-8">
              <h2 className="text-xl font-semibold text-white mb-4">What kind of support is available?</h2>
              <p className="text-[#94A3B8] leading-relaxed">
                We provide email support for all users, with priority support available for premium plans. Our help center contains tutorials, FAQs, and troubleshooting guides. For technical issues or feature requests, please contact us at hello@quizgenius.com.
              </p>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}