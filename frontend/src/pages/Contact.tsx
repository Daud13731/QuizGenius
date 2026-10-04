import type { ReactNode } from 'react'
import {
  Mail,
  MapPin,
  Clock,
  Facebook,
  Github,
  PlayCircle,
  MessageCircle,
  LifeBuoy,
  Sparkles,
  ArrowUpRight,
} from 'lucide-react'
import { motion } from 'framer-motion'

const CONTACT_EMAIL = 'daudkhan4002@gmail.com'
const EMAIL_HREF = `mailto:${CONTACT_EMAIL}?subject=QuizGenius%20Inquiry`

export default function Contact() {
  const contactInfo: { icon: ReactNode; title: string; value: string; isEmail?: boolean }[] = [
    { icon: <Mail className="w-6 h-6" />, title: 'Email', value: CONTACT_EMAIL, isEmail: true },
    { icon: <MapPin className="w-6 h-6" />, title: 'Location', value: 'City University of Science and Information Technology' },
    { icon: <Clock className="w-6 h-6" />, title: 'Response Time', value: 'Within 24 hours' },
  ]

  const infoSections: { icon: ReactNode; title: string; description: string }[] = [
    {
      icon: <MessageCircle className="w-5 h-5" />,
      title: 'Get in Touch',
      description:
        'Have questions about QuizGenius, need support, or want to share feedback? We\u2019d be happy to hear from you.',
    },
    {
      icon: <LifeBuoy className="w-5 h-5" />,
      title: 'Project Support',
      description:
        'For help with quizzes, courses, accounts, or general platform questions, contact us anytime.',
    },
    {
      icon: <Sparkles className="w-5 h-5" />,
      title: 'Feedback & Collaboration',
      description: 'Suggestions, feature ideas, and collaboration inquiries are always welcome.',
    },
  ]

  const socialLinks: { icon: ReactNode; href: string; label: string; external?: boolean }[] = [
    {
      icon: <Facebook className="w-5 h-5" />,
      href: 'https://www.facebook.com/profile.php?id=61594095252195',
      label: 'Facebook',
      external: true,
    },
    {
      icon: <PlayCircle className="w-5 h-5" />,
      href: 'https://drive.google.com/file/d/1vaQG5bWso-GU0Q24J-4_87mnF584Munk/view?usp=sharing',
      label: 'QuizGenius Demo Video',
      external: true,
    },
    {
      icon: <Github className="w-5 h-5" />,
      href: 'https://github.com/Daud13731/QuizGenius',
      label: 'QuizGenius on GitHub',
      external: true,
    },
  ]

  return (
    <div style={{ background: '#0A0A0F' }}>
      {/* Header */}
      <section className="pt-32 pb-16" style={{ background: '#0A0A0F' }}>
        {/* Gradient Orbs */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="gradient-orb gradient-orb-indigo w-[600px] h-[600px] -top-40 right-0 animate-orb-float"></div>
          <div className="gradient-orb gradient-orb-purple w-[500px] h-[500px] top-1/2 left-0 animate-orb-float" style={{ animationDelay: '-7s' }}></div>
        </div>

        <div className="relative max-w-4xl mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h1 className="text-h1 font-bold text-white mb-6">
              <span className="bg-gradient-to-r from-[#6366F1] to-cyan-400 bg-clip-text text-transparent">Contact</span>{' '}
              Us
            </h1>
            <p className="text-lg text-[#94A3B8] max-w-2xl mx-auto">
              Questions, support, or feedback about QuizGenius? Reach us anytime.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Contact Information */}
      <section className="pb-24 pt-4" style={{ background: '#0A0A0F' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-start">
            {/* Information Section */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="space-y-4"
            >
              {infoSections.map((info) => (
                <div
                  key={info.title}
                  className="glass-card p-6 sm:p-7 transition-all duration-300 hover:border-[rgba(99,102,241,0.35)] hover:bg-white/[0.05]"
                >
                  <div className="flex items-start gap-4">
                    <div className="contact-info-icon shrink-0" style={{ width: 44, height: 44, borderRadius: 12 }}>
                      {info.icon}
                    </div>
                    <div className="min-w-0">
                      <h2 className="font-semibold text-white text-lg mb-1.5">{info.title}</h2>
                      <p className="text-[#94A3B8] text-[15px] leading-relaxed">{info.description}</p>
                    </div>
                  </div>
                </div>
              ))}
            </motion.div>

            {/* Contact Info Cards */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="space-y-4"
            >
              {contactInfo.map((info) =>
                info.isEmail ? (
                  <a
                    key={info.title}
                    href={EMAIL_HREF}
                    className="contact-info-card group cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#6366F1] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0A0F]"
                    aria-label={`Email us at ${info.value}`}
                  >
                    <div className="contact-info-icon">
                      {info.icon}
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-semibold text-white">{info.title}</h3>
                      <p className="text-[#94A3B8] break-words group-hover:text-[#A5B4FC] transition-colors">
                        {info.value}
                      </p>
                    </div>
                    <ArrowUpRight className="w-5 h-5 ml-auto shrink-0 text-[#475569] group-hover:text-[#818CF8] transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </a>
                ) : (
                  <div key={info.title} className="contact-info-card">
                    <div className="contact-info-icon">
                      {info.icon}
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-semibold text-white">{info.title}</h3>
                      <p className="text-[#94A3B8] break-words">{info.value}</p>
                    </div>
                  </div>
                )
              )}

              {/* Social Links */}
              <div className="pt-4">
                <h3 className="text-lg font-semibold text-white mb-4">
                  Follow Us
                </h3>
                <div className="flex space-x-4">
                  {socialLinks.map((social) => (
                    <a
                      key={social.label}
                      href={social.href}
                      className="social-icon"
                      aria-label={social.label}
                      {...(social.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                    >
                      {social.icon}
                    </a>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>
    </div>
  )
}