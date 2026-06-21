import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

export default function DocumentationPage() {
  return (
    <div style={{ background: '#0A0A0F' }}>
      <section className="pt-32 pb-20" style={{ background: '#0A0A0F' }}>
        <div className="max-w-3xl mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h1 className="text-h1 font-bold text-white mb-4">
              QuizGenius <span className="bg-gradient-to-r from-[#6366F1] to-cyan-400 bg-clip-text text-transparent">Documentation</span>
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
              <h2 className="text-xl font-semibold text-white mb-4">Getting Started</h2>
              <p className="text-[#94A3B8] leading-relaxed">
                Welcome to QuizGenius! This guide will help you get started with our AI-powered quiz generation platform. 
                Simply sign up, upload your PDF content, and let our AI agents create high-quality quizzes for your students.
              </p>
            </div>

            {/* Upload PDF Guide */}
            <div className="glass-card p-8">
              <h2 className="text-xl font-semibold text-white mb-4">Upload PDF Guide</h2>
              <p className="text-[#94A3B8] leading-relaxed">
                Learn how to effectively upload and process PDF documents for optimal quiz generation results. 
                We support standard PDF files up to 50MB, including scanned documents and image-based PDFs.
              </p>
            </div>

            {/* Quiz Generation */}
            <div className="glass-card p-8">
              <h2 className="text-xl font-semibold text-white mb-4">Quiz Generation</h2>
              <p className="text-[#94A3B8] leading-relaxed">
                Understand how our multi-agent AI system creates high-quality quizzes from your content. 
                Four specialized AI agents work together to analyze content, generate questions, validate answers, and create explanations.
              </p>
            </div>

            {/* Student Guide */}
            <div className="glass-card p-8">
              <h2 className="text-xl font-semibold text-white mb-4">Student Guide</h2>
              <p className="text-[#94A3B8] leading-relaxed">
                Help your students make the most of QuizGenius quizzes for effective learning. 
                Students receive instant feedback with detailed explanations for each question, promoting better understanding and retention.
              </p>
            </div>

            {/* API Reference */}
            <div className="glass-card p-8">
              <h2 className="text-xl font-semibold text-white mb-4">API Reference</h2>
              <p className="text-[#94A3B8] leading-relaxed">
                For developers looking to integrate QuizGenius into their applications, we provide a comprehensive REST API. 
                View our complete <Link to="/api">API documentation</Link> for endpoint details, authentication, and examples.
              </p>
            </div>

            {/* Contact & Support */}
            <div className="glass-card p-8">
              <h2 className="text-xl font-semibold text-white mb-4">Contact & Support</h2>
              <p className="text-[#94A3B8] leading-relaxed">
                If you have questions or need assistance, please contact us at hello@quizgenius.com. 
                Our support team is available to help with technical issues, feature requests, and general inquiries.
              </p>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}