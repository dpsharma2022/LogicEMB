'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Search, ChevronDown, ChevronUp, Mail, MessageCircle, BookOpen, CreditCard, User, Shield, ArrowRight, Zap } from 'lucide-react'

const FAQS = [
  {
    category: 'Courses',
    icon: <BookOpen size={16} />,
    questions: [
      { q: 'How do I access a course after purchasing?', a: 'After successful payment, the course is instantly added to your "My Courses" page. You can start learning immediately with lifetime access.' },
      { q: 'Can I download course content for offline viewing?', a: 'Currently, courses are available for online streaming only. We are working on offline download support for a future update.' },
      { q: 'Is there a certificate upon course completion?', a: 'Yes! Once you complete all lessons in a course, a verified Certificate of Completion is automatically generated and available in your profile under Certificates.' },
      { q: 'How long do I have access to a purchased course?', a: 'All purchased courses come with lifetime access. You can revisit the content anytime, even after course updates.' },
    ],
  },
  {
    category: 'Billing & Payments',
    icon: <CreditCard size={16} />,
    questions: [
      { q: 'What payment methods are accepted?', a: 'We accept all major credit/debit cards (Visa, MasterCard, RuPay), UPI, net banking, and popular wallets. All transactions are secured with 256-bit SSL encryption.' },
      { q: 'Is there a refund policy?', a: 'Yes, we offer a 30-day money-back guarantee. If you are not satisfied with a course, contact our support team within 30 days of purchase for a full refund.' },
      { q: 'Will I receive an invoice for my purchase?', a: 'Yes, a detailed invoice including GST breakdown is sent to your registered email immediately after a successful payment. You can also download it from Order History.' },
      { q: 'Are course prices inclusive of GST?', a: 'Course prices shown on the website are exclusive of GST. An 18% GST is added at checkout as per Indian tax regulations.' },
    ],
  },
  {
    category: 'Account',
    icon: <User size={16} />,
    questions: [
      { q: 'How do I reset my password?', a: 'Click "Forgot Password" on the login page. Enter your registered email to receive an OTP. Use the OTP on the Reset Password page to set a new password.' },
      { q: 'Can I change my registered email address?', a: 'Email changes are not supported directly from settings for security reasons. Please contact support at official@logicemb.com with your request and verification details.' },
      { q: 'How do I delete my account?', a: 'To delete your account, please contact our support team. Note that account deletion is irreversible and you will lose access to all purchased courses and certificates.' },
    ],
  },
  {
    category: 'Technical',
    icon: <Shield size={16} />,
    questions: [
      { q: 'Which browsers are supported?', a: 'LogicEMB works best on the latest versions of Chrome, Firefox, Edge, and Safari. We recommend keeping your browser updated for the best experience.' },
      { q: 'The video is not loading. What should I do?', a: 'Try refreshing the page, clearing browser cache, or switching browsers. If the issue persists, check your internet connection or contact support.' },
    ],
  },
]

const QUICK_LINKS = [
  { icon: <BookOpen size={16} />, label: 'Browse Courses', href: '/courses' },
  { icon: <User size={16} />, label: 'My Profile', href: '/profile' },
  { icon: <CreditCard size={16} />, label: 'Order History', href: '/order-history' },
  { icon: <Shield size={16} />, label: 'Account Settings', href: '/settings' },
]

export default function SupportPage() {
  const [search, setSearch] = useState('')
  const [openItem, setOpenItem] = useState<string | null>(null)

  const allQuestions = FAQS.flatMap((cat) => cat.questions.map((q) => ({ ...q, category: cat.category })))
  const filtered = search.trim()
    ? allQuestions.filter((q) => q.q.toLowerCase().includes(search.toLowerCase()) || q.a.toLowerCase().includes(search.toLowerCase()))
    : null

  return (
    <div className="min-h-screen bg-[#F5F7FA]">

      {/* Hero */}
      <section className="bg-gradient-to-br from-[#071A30] to-[#0d2a4a] py-16 px-4 text-center">
        <span className="inline-flex items-center gap-2 px-4 py-1.5 bg-white/10 text-orange-300 text-xs font-semibold rounded-full border border-white/10 mb-5">
          <Zap size={13} /> Help Center
        </span>
        <h1 className="text-3xl md:text-4xl font-bold text-white mb-3">How can we help you?</h1>
        <p className="text-gray-400 text-sm mb-8 max-w-md mx-auto">Search our knowledge base or browse the FAQs below.</p>
        <div className="relative max-w-xl mx-auto">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-12 pr-4 py-4 rounded-2xl bg-white text-gray-700 text-sm placeholder-gray-400 focus:outline-none focus:ring-4 focus:ring-orange-500/20 shadow-sm"
            placeholder="Search for answers... (e.g. refund, certificate, login)" />
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-4 py-12 space-y-10">

        {/* Search results */}
        {filtered && (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100">
              <p className="text-sm font-semibold text-gray-600">{filtered.length} result{filtered.length !== 1 ? 's' : ''} for &ldquo;{search}&rdquo;</p>
            </div>
            {filtered.length === 0 ? (
              <div className="px-6 py-10 text-center">
                <p className="text-gray-500 text-sm mb-3">No results found for &ldquo;{search}&rdquo;</p>
                <button onClick={() => setSearch('')} className="text-sm text-[#E65100] font-medium hover:underline">Clear search</button>
              </div>
            ) : (
              <div className="divide-y divide-gray-50">
                {filtered.map((item, i) => (
                  <div key={i} className="p-6">
                    <span className="text-xs font-semibold text-[#E65100] bg-orange-50 px-2 py-0.5 rounded-full border border-orange-100 mb-2 inline-block">{item.category}</span>
                    <p className="text-sm font-semibold text-[#071A30] mb-2">{item.q}</p>
                    <p className="text-sm text-gray-500 leading-relaxed">{item.a}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Quick links */}
        {!filtered && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {QUICK_LINKS.map((link) => (
              <Link key={link.href} href={link.href}
                className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 text-center hover:border-orange-100 hover:shadow-md transition-all group">
                <div className="w-10 h-10 rounded-xl bg-orange-50 flex items-center justify-center mx-auto mb-3 group-hover:bg-orange-100 transition-colors">
                  <span className="text-[#E65100]">{link.icon}</span>
                </div>
                <p className="text-sm font-semibold text-[#071A30]">{link.label}</p>
              </Link>
            ))}
          </div>
        )}

        {/* FAQ sections */}
        {!filtered && FAQS.map((cat) => (
          <div key={cat.category} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-orange-50 flex items-center justify-center text-[#E65100]">
                {cat.icon}
              </div>
              <h2 className="text-base font-bold text-[#071A30]">{cat.category}</h2>
            </div>
            <div className="divide-y divide-gray-50">
              {cat.questions.map((item, i) => {
                const key = `${cat.category}-${i}`
                const isOpen = openItem === key
                return (
                  <div key={i}>
                    <button onClick={() => setOpenItem(isOpen ? null : key)}
                      className="w-full flex items-center justify-between gap-4 px-6 py-4 text-left hover:bg-gray-50 transition-colors">
                      <p className="text-sm font-semibold text-[#071A30]">{item.q}</p>
                      {isOpen ? <ChevronUp size={16} className="text-[#E65100] shrink-0" /> : <ChevronDown size={16} className="text-gray-400 shrink-0" />}
                    </button>
                    {isOpen && (
                      <div className="px-6 pb-5">
                        <p className="text-sm text-gray-500 leading-relaxed">{item.a}</p>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        ))}

        {/* Contact support */}
        <div className="bg-gradient-to-r from-[#071A30] to-[#0d2a4a] rounded-2xl p-8 text-center">
          <div className="w-14 h-14 rounded-2xl bg-white/10 flex items-center justify-center mx-auto mb-4">
            <MessageCircle size={26} className="text-orange-300" />
          </div>
          <h2 className="text-xl font-bold text-white mb-2">Still need help?</h2>
          <p className="text-gray-400 text-sm mb-6 max-w-sm mx-auto">
            Our support team responds within 24 hours on working days.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <a href="mailto:official@logicemb.com"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-[#F4511E] to-[#BF360C] text-white font-semibold rounded-xl hover:brightness-105 transition-all text-sm">
              <Mail size={15} /> Email Support
            </a>
            <Link href="/contact"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-white/10 border border-white/20 text-white font-semibold rounded-xl hover:bg-white/20 transition-all text-sm">
              Contact Form <ArrowRight size={15} />
            </Link>
          </div>
          <p className="text-gray-500 text-xs mt-4">official@logicemb.com · Mon–Sat, 9AM–6PM IST</p>
        </div>

      </div>
    </div>
  )
}
