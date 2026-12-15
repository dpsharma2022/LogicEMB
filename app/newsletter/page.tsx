'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Mail, CheckCircle, Zap, BookOpen, TrendingUp, Users, ArrowRight, Cpu, Code2 } from 'lucide-react'
import { apiRequest, ApiError } from '@/lib/api-client'

const RECENT_TOPICS = [
  { tag: 'Embedded C', title: 'Mastering Interrupts in STM32 Microcontrollers', date: 'Dec 10, 2024' },
  { tag: 'PCB Design', title: 'KiCad 8.0: New Features & Design Best Practices', date: 'Dec 3, 2024' },
  { tag: 'Python', title: 'Python for Hardware Engineers: Serial Communication', date: 'Nov 26, 2024' },
  { tag: 'Electronics', title: 'Understanding MOSFET Gate Drive Circuits', date: 'Nov 19, 2024' },
]

const BENEFITS = [
  { icon: <Zap size={20} className="text-[#E65100]" />, title: 'Weekly Tutorials', desc: 'Hand-picked tutorials on PCB design, embedded systems, Python, and more — delivered every Tuesday.' },
  { icon: <TrendingUp size={20} className="text-[#E65100]" />, title: 'Industry Insights', desc: 'Stay current with trends in electronics engineering, IoT, and embedded development.' },
  { icon: <BookOpen size={20} className="text-[#E65100]" />, title: 'Project Ideas', desc: 'Real-world project walkthroughs with schematics, code, and BOM included.' },
  { icon: <Users size={20} className="text-[#E65100]" />, title: 'Community Highlights', desc: 'Showcase of community projects, member achievements, and open-source contributions.' },
  { icon: <Code2 size={20} className="text-[#E65100]" />, title: 'Code Snippets', desc: 'Useful code snippets for microcontrollers, sensors, and communication protocols.' },
  { icon: <Cpu size={20} className="text-[#E65100]" />, title: 'Product Reviews', desc: 'Honest reviews of dev boards, tools, and components recommended by engineers.' },
]

const TAG_COLORS: Record<string, string> = {
  'Embedded C': 'bg-blue-50 text-blue-700 border-blue-100',
  'PCB Design': 'bg-purple-50 text-purple-700 border-purple-100',
  'Python': 'bg-yellow-50 text-yellow-700 border-yellow-100',
  'Electronics': 'bg-green-50 text-green-700 border-green-100',
}

export default function NewsletterPage() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      await apiRequest('/newsletter', { method: 'POST', body: JSON.stringify({ email }) })
      setSuccess(true)
    } catch (err) {
      if (err instanceof ApiError) setError(err.message)
      else setError('Something went wrong. Please try again.')
    } finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen bg-[#F5F7FA]">

      {/* Hero */}
      <section className="bg-gradient-to-br from-[#071A30] to-[#0d2a4a] py-20 px-4">
        <div className="max-w-3xl mx-auto text-center">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 bg-white/10 text-orange-300 text-xs font-semibold rounded-full border border-white/10 mb-6">
            <Mail size={13} /> Weekly Newsletter
          </span>
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4 leading-tight">
            Level Up Your Engineering Skills
          </h1>
          <p className="text-gray-400 text-lg mb-10 max-w-xl mx-auto">
            Join 12,000+ engineers getting weekly tutorials, project ideas, and industry insights on electronics & programming.
          </p>

          {success ? (
            <div className="bg-green-900/30 border border-green-500/30 rounded-2xl p-6 inline-flex flex-col items-center gap-3">
              <CheckCircle size={40} className="text-green-400" />
              <p className="text-white font-semibold text-lg">You&apos;re subscribed! 🎉</p>
              <p className="text-gray-400 text-sm">Check your inbox for a confirmation email.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
              <div className="flex-1 relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-11 pr-4 py-3.5 rounded-xl bg-white/10 border border-white/20 text-white placeholder-gray-400 focus:outline-none focus:border-[#E65100] focus:ring-2 focus:ring-orange-500/20 transition-all text-sm"
                  placeholder="Enter your email address" required />
              </div>
              <button type="submit" disabled={loading}
                className="px-6 py-3.5 bg-gradient-to-r from-[#F4511E] to-[#BF360C] text-white font-semibold rounded-xl hover:brightness-105 transition-all disabled:opacity-60 flex items-center gap-2 justify-center shrink-0">
                {loading ? <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <>Subscribe <ArrowRight size={15} /></>}
              </button>
            </form>
          )}
          {error && <p className="text-red-400 text-sm mt-3">{error}</p>}
          <p className="text-gray-500 text-xs mt-4">Free forever. Unsubscribe anytime. No spam.</p>
        </div>
      </section>

      {/* Benefits */}
      <section className="py-16 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-2xl font-bold text-[#071A30] mb-3">What&apos;s inside every issue</h2>
            <p className="text-gray-500 text-sm">Carefully curated content for electronics and programming engineers</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {BENEFITS.map((b) => (
              <div key={b.title} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <div className="w-10 h-10 rounded-xl bg-orange-50 flex items-center justify-center mb-4">
                  {b.icon}
                </div>
                <h3 className="text-sm font-bold text-[#071A30] mb-2">{b.title}</h3>
                <p className="text-xs text-gray-500 leading-relaxed">{b.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Recent issues */}
      <section className="py-10 px-4 bg-white border-t border-gray-100">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-xl font-bold text-[#071A30]">Recent Issues</h2>
              <p className="text-sm text-gray-500 mt-1">A look at what we&apos;ve been sending</p>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {RECENT_TOPICS.map((t) => (
              <div key={t.title} className="flex items-start gap-4 p-5 bg-[#F5F7FA] rounded-2xl border border-gray-100 hover:border-orange-100 transition-colors">
                <div className="w-10 h-10 rounded-xl bg-white border border-gray-100 flex items-center justify-center shrink-0">
                  <Mail size={16} className="text-[#E65100]" />
                </div>
                <div>
                  <span className={`inline-block text-xs font-semibold px-2 py-0.5 rounded-full border mb-2 ${TAG_COLORS[t.tag] || 'bg-gray-50 text-gray-600 border-gray-100'}`}>
                    {t.tag}
                  </span>
                  <p className="text-sm font-semibold text-[#071A30] leading-snug">{t.title}</p>
                  <p className="text-xs text-gray-400 mt-1">{t.date}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA bottom */}
      <section className="py-14 px-4 bg-gradient-to-r from-[#F4511E] via-[#E65100] to-[#BF360C]">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-2xl font-bold text-white mb-3">Ready to level up?</h2>
          <p className="text-orange-100 text-sm mb-6">Join 12,000+ engineers. Get your first issue this Tuesday.</p>
          {!success && (
            <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 max-w-sm mx-auto">
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                className="flex-1 px-4 py-3 rounded-xl bg-white/20 border border-white/30 text-white placeholder-orange-200 focus:outline-none focus:bg-white/30 text-sm"
                placeholder="your@email.com" required />
              <button type="submit" disabled={loading}
                className="px-5 py-3 bg-white text-[#E65100] font-bold rounded-xl hover:bg-orange-50 transition-all text-sm shrink-0">
                Subscribe Free
              </button>
            </form>
          )}
          {success && <p className="text-white font-semibold">✓ You&apos;re subscribed! Check your inbox.</p>}
        </div>
      </section>

    </div>
  )
}
