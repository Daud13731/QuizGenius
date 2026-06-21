import { Link } from 'react-router-dom';
import { Users, Briefcase, Sparkles, Mail } from 'lucide-react';

export default function CareersPage() {
  return (
    <div className="overflow-hidden">
      {/* Hero Section */}
      <section className="relative min-h-[60vh] flex items-center overflow-hidden" style={{ background: '#0A0A0F' }}>
        {/* Gradient Orbs Background */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="gradient-orb gradient-orb-purple w-[600px] h-[600px] -top-40 -left-40 animate-orb-float"></div>
          <div className="gradient-orb gradient-orb-cyan w-[500px] h-[500px] top-1/3 right-0 animate-orb-float" style={{ animationDelay: '-5s' }}></div>
          <div className="gradient-orb gradient-orb-indigo w-[400px] h-[400px] bottom-0 left-1/3 animate-orb-float" style={{ animationDelay: '-10s' }}></div>
        </div>

        {/* Grid Pattern */}
        <div className="absolute inset-0 opacity-[0.02]" style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, white 1px, transparent 0)', backgroundSize: '40px 40px' }}></div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-20">
          <div className="text-center">
            {/* Badge */}
            <div className="premium-badge mb-6 inline-flex items-center space-x-2 px-4 py-2 bg-[#111118] rounded-full border border-white/10">
              <Users className="w-4 h-4" />
              Careers
            </div>

            <h1 className="text-display font-extrabold text-white mb-6 leading-tight">
              Join Our Team
            </h1>
            <p className="text-lg text-[#94A3B8] mb-8 max-w-xl mx-auto leading-relaxed">
              We are a student FYP team building the future of education technology
            </p>
          </div>
        </div>
      </section>

      {/* Content Sections */}
      <section className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Team Message */}
          <div className="mb-16">
            <div className="team-message p-8 bg-[#111118] rounded-xl border border-white/5 text-center">
              <Users className="w-10 h-10 mb-4 text-[#6366F1]" />
              <h2 className="text-h2 font-bold text-white mb-4">
                We are a student FYP team
              </h2>
              <p className="text-[#94A3B8]">
                QuizGenius was created as a Final Year Project by a dedicated team of students passionate about revolutionizing education through AI technology.
              </p>
            </div>
          </div>

          {/* Open Positions */}
          <div className="mb-16">
            <h2 className="text-h2 font-bold text-white mb-6">
              Open Positions
            </h2>
            <p className="text-[#94A3B8] mb-6">
              Check back regularly for new opportunities as we grow
            </p>
            <div className="positions-container">
              <div className="position-item p-6 bg-[#111118] rounded-xl border border-white/5">
                <div className="flex items-center space-x-4">
                  <div className="w-8 h-8 bg-yellow-500/20 rounded-full flex items-center justify-center">
                    <Briefcase className="w-4 h-4 text-yellow-400" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-white mb-2">
                      None currently available
                    </h3>
                    <p className="text-[#94A3B8]">
                      We're not hiring at the moment, but please check back soon for new opportunities.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Mission Statement */}
          <div className="mb-16">
            <h2 className="text-h2 font-bold text-white mb-6">
              Our Mission
            </h2>
            <p className="text-[#94A3B8] mb-6">
              Building something great that makes education more accessible and effective for everyone
            </p>
            <div className="mission-card p-8 bg-[#111118] rounded-xl border border-white/5">
              <Sparkles className="w-8 h-8 mb-4 text-[#6366F1]" />
              <h3 className="text-xl font-semibold text-white mb-4">
                Building something great
              </h3>
              <p className="text-[#94A3B8]">
                We're creating AI-powered tools that help educators save time and improve learning outcomes. Every line of code we write is driven by our commitment to making quality education accessible to all.
              </p>
            </div>
          </div>

          {/* Contact for Opportunities */}
          <div>
            <h2 className="text-h2 font-bold text-white mb-6">
              Get in Touch
            </h2>
            <p className="text-[#94A3B8] mb-6">
              Interested in working with us? Reach out for future opportunities
            </p>
            <div className="contact-card p-8 bg-[#111118] rounded-xl border border-white/5 text-center">
              <Mail className="w-10 h-10 mb-4 text-[#6366F1]" />
              <h3 className="text-xl font-semibold text-white mb-4">
                Contact us for opportunities
              </h3>
              <p className="text-[#94A3B8] mb-6">
                While we don't have open positions right now, we're always interested in hearing from talented individuals who share our vision.
              </p>
              <p className="font-mono text-lg text-[#6366F1] mb-6">
                careers@quizgenius.com
              </p>
              <p className="text-sm text-[#94A3B8]">
                We'll keep your information on file and reach out when suitable positions become available.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}