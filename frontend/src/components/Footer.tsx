import { Link } from 'react-router-dom'
import { Facebook, Github, PlayCircle } from 'lucide-react'
import type { ReactNode } from 'react'

export default function Footer() {
  const currentYear = new Date().getFullYear()

    const productLinks = [
        { name: 'Features', path: '/features' },
        { name: 'Pricing', path: '/pricing' },
      ]
    
       const companyLinks = [
        { name: 'About QuizGenius', path: '/about' },
        { name: 'Contact Us', path: '/contact' },
      ]
    
       const supportLinks = [
        { name: 'Help Center', path: '/contact' },
        { name: 'Documentation', path: '/documentation' },
      ]

    const legalLinks = [
     { name: 'Privacy Policy', path: '/privacy' },
     { name: 'Terms of Service', path: '/terms' },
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

  const footerLinkClass = 'text-sm text-[#64748B] hover:text-[#A5B4FC] transition-colors duration-200'
  const columnTitleClass = 'text-label text-white mb-5'

  const columns = [
    { title: 'Product', links: productLinks },
    { title: 'Company', links: companyLinks },
    { title: 'Support', links: supportLinks },
    { title: 'Legal', links: legalLinks },
  ]

  return (
    <footer className="section-darkest text-white border-t border-white/10">
      {/* Main Footer Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-2 md:grid-cols-12 gap-8">
          {/* Brand Column */}
          <div className="col-span-2 md:col-span-4">
            <Link to="/" className="inline-flex items-center space-x-2.5 mb-4">
              <div className="w-10 h-10 bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
                <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
              </div>
              <span className="text-2xl font-bold bg-gradient-to-r from-[#6366F1] via-[#8B5CF6] to-cyan-400 bg-clip-text text-transparent">
                QuizGenius
              </span>
            </Link>
            <p className="text-[#64748B] text-sm leading-relaxed max-w-xs">
              AI-powered quiz generation platform for educators worldwide.
            </p>
          </div>

          {/* Link Columns */}
          {columns.map((column) => (
            <div key={column.title} className="md:col-span-2">
              <h3 className={columnTitleClass}>{column.title}</h3>
              <ul className="space-y-3">
                {column.links.map((link, idx) => (
                  <li key={idx}>
                    <Link to={link.path} className={footerLinkClass}>
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-[#64748B] text-sm text-center md:text-left">
              © {currentYear} QuizGenius. All rights reserved.
              <span className="whitespace-nowrap">
                <span className="mx-2">•</span>
                Designed &amp; Developed by <span className="text-[#818CF8] font-medium">Daud Khan</span>
              </span>
            </p>
            <div className="flex items-center space-x-3">
              {socialLinks.map((social, idx) => (
                <a
                  key={idx}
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
        </div>
      </div>
    </footer>
  )
}
