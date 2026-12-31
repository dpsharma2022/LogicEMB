import Link from 'next/link'
import Image from 'next/image'
import { Facebook, Instagram, Linkedin } from 'lucide-react'
import { CONTACT_DETAILS } from '@/lib/constants'
import VisitorCounter from '@/components/layout/VisitorCounter'
import CookiePreferencesButton from '@/components/layout/CookiePreferencesButton'

export default function Footer() {
  const footerSections = [
    {
      title: 'Company',
      links: [
        { label: 'About Us', href: '/about' },
        { label: 'Privacy Policy', href: '/privacy' },
        { label: 'Terms of Service', href: '/terms' },
      ],
    },
    {
      title: 'Learning Resources',
      links: [
        { label: 'Tutorials', href: '/tutorials' },
        { label: 'Courses', href: '/courses' },
        { label: 'Python Basics', href: '/python' },
        { label: 'PCB Design', href: '/pcb-design' },
      ],
    },
    {
      title: 'Engineering',
      links: [
        { label: 'Embedded Systems', href: '/embedded' },
        { label: 'Microcontrollers', href: '/microcontrollers' },
        { label: 'Electronics', href: '/electronics' },
        { label: 'Projects', href: '/projects' },
      ],
    },
    {
      title: 'Connect',
      links: [
        { label: 'Contact Us', href: '/contact' },
        { label: 'Newsletter', href: '/newsletter' },
        { label: 'Community', href: '/community' },
        { label: 'Support', href: '/support' },
      ],
    },
  ]

  const careerLinks = [
    { label: 'Open Positions', href: '/careers#openings' },
    { label: 'Why LogicEMB?', href: '/careers#benefits' },
    { label: 'Our Values', href: '/careers#values' },
    { label: 'Apply Now', href: '/careers#openings' },
  ]

  return (
    <footer className="bg-[#1A2238] text-gray-300">
      <div className="max-w-[1280px] mx-auto px-4 md:px-6 py-8 md:py-12">
        {/* Main Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-6 mb-8">
          {/* Logo + Tagline */}
          <div className="col-span-2 sm:col-span-3 lg:col-span-1 flex items-center justify-center lg:justify-start mb-4 lg:mb-0">
            <Link href="/" className="flex items-center justify-center">
              <Image
                src="/LogicEMB_logo_with title.svg"
                alt="LogicEMB"
                width={140}
                height={140}
                className="w-32 h-32 sm:w-36 sm:h-36 object-contain"
              />
            </Link>
          </div>

          {/* Link Columns */}
          {footerSections.map((section) => (
            <div key={section.title}>
              <h3 className="text-white font-bold text-sm mb-4">{section.title}</h3>
              <ul className="space-y-2">
                {section.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-gray-400 hover:text-[#E65100] transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* Careers Column */}
          <div>
            <h3 className="text-white font-bold text-sm mb-4 flex items-center gap-1.5">
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#E65100]" />
              Careers
            </h3>
            <ul className="space-y-2">
              {careerLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-sm text-gray-400 hover:text-[#E65100] transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
            <Link
              href="/careers"
              className="inline-block mt-4 px-3 py-1.5 text-xs font-normal bg-[#E65100] text-white rounded-full hover:bg-[#BF360C] transition-colors"
            >
              We&apos;re Hiring!
            </Link>
          </div>
        </div>

        <div className="mt-2 grid grid-cols-1 gap-4 border-t border-gray-700/70 pt-5 pb-6 text-sm text-gray-400 sm:grid-cols-[1fr_auto_auto] sm:items-center">
          <div className="sm:justify-self-start"><VisitorCounter /></div>
          <div className="flex flex-wrap gap-x-5 gap-y-2 sm:justify-self-end">
            <a href={`tel:${CONTACT_DETAILS.phone}`} className="hover:text-[#E65100] transition-colors">{CONTACT_DETAILS.phone}</a>
            <a href={`mailto:${CONTACT_DETAILS.email}`} className="hover:text-[#E65100] transition-colors">{CONTACT_DETAILS.email}</a>
          </div>
          <nav aria-label="Social media" className="flex items-center gap-4 sm:justify-self-end">
            <a href={CONTACT_DETAILS.social.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" title="LinkedIn" className="hover:text-[#E65100] transition-colors"><Linkedin size={19} /></a>
            <a href={CONTACT_DETAILS.social.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook" title="Facebook" className="hover:text-[#E65100] transition-colors"><Facebook size={19} /></a>
            <a href={CONTACT_DETAILS.social.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram" title="Instagram" className="hover:text-[#E65100] transition-colors"><Instagram size={19} /></a>
            <a href={CONTACT_DETAILS.social.x} target="_blank" rel="noopener noreferrer" aria-label="X" title="X" className="hover:text-[#E65100] transition-colors"><span aria-hidden="true" className="text-base font-bold leading-none">𝕏</span></a>
          </nav>
        </div>

        {/* Bottom Bar */}
        <div className="pt-6 md:pt-8 border-t border-gray-700 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs sm:text-sm text-gray-500">
          <p className="text-center sm:text-left">© {new Date().getFullYear()} LogicEMB. All rights reserved.</p>
          <div className="flex items-center gap-4 sm:gap-6">
            <CookiePreferencesButton />
            <Link href="/privacy" className="hover:text-[#E65100] transition-colors">
              Privacy
            </Link>
            <Link href="/terms" className="hover:text-[#E65100] transition-colors">
              Terms
            </Link>
            <Link href="/contact" className="hover:text-[#E65100] transition-colors">
              Contact
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
