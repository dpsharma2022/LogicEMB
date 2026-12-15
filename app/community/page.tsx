import Link from 'next/link'
import { Users, MessageSquare, Github, ArrowRight, Cpu, Code2, Zap, Award, BookOpen, Globe, Star } from 'lucide-react'

const STATS = [
  { value: '12,000+', label: 'Members' },
  { value: '3,500+', label: 'Discussions' },
  { value: '800+', label: 'Projects Shared' },
  { value: '95%', label: 'Questions Answered' },
]

const CHANNELS = [
  {
    icon: <MessageSquare size={22} className="text-[#5865F2]" />,
    name: 'Discord Server',
    desc: 'Real-time chat with engineers. Channels for PCB design, embedded systems, Python, job hunting, and project showcases.',
    members: '8,200+ members',
    cta: 'Join Discord',
    href: '#',
    color: 'bg-[#5865F2]/10 border-[#5865F2]/20',
    btnColor: 'bg-[#5865F2] hover:bg-[#4752c4]',
  },
  {
    icon: <Github size={22} className="text-[#071A30]" />,
    name: 'GitHub Organization',
    desc: 'Open-source projects, code examples, and hardware designs. Contribute to community repositories and showcase your work.',
    members: '1,800+ contributors',
    cta: 'View on GitHub',
    href: '#',
    color: 'bg-gray-50 border-gray-200',
    btnColor: 'bg-[#071A30] hover:bg-gray-800',
  },
  {
    icon: <Globe size={22} className="text-[#E65100]" />,
    name: 'Forum',
    desc: 'Ask questions, share solutions, and get help from experienced engineers. Categorized by topic for easy navigation.',
    members: '5,000+ posts',
    cta: 'Visit Forum',
    href: '#',
    color: 'bg-orange-50 border-orange-100',
    btnColor: 'bg-gradient-to-r from-[#F4511E] to-[#BF360C]',
  },
]

const TOPICS = [
  { icon: <Cpu size={16} />, name: 'Embedded Systems', posts: 1240 },
  { icon: <Code2 size={16} />, name: 'Python & C/C++', posts: 980 },
  { icon: <Zap size={16} />, name: 'PCB Design', posts: 760 },
  { icon: <BookOpen size={16} />, name: 'Course Help', posts: 650 },
  { icon: <Award size={16} />, name: 'Projects & Builds', posts: 540 },
  { icon: <Star size={16} />, name: 'Career & Jobs', posts: 420 },
]

const GUIDELINES = [
  { no: '01', title: 'Be Respectful', desc: 'Treat all community members with respect. No harassment, discrimination, or personal attacks.' },
  { no: '02', title: 'Stay On Topic', desc: 'Keep discussions relevant to electronics, programming, and engineering. Use appropriate channels.' },
  { no: '03', title: 'Share Knowledge', desc: 'Help others when you can. Sharing knowledge is what makes this community valuable for everyone.' },
  { no: '04', title: 'No Spam', desc: 'Do not post unsolicited promotions, referral links, or repetitive messages. Quality over quantity.' },
]

const DISCUSSIONS = [
  { tag: 'PCB Design', title: 'Best practices for high-speed PCB layout — differential pairs and controlled impedance', replies: 24, views: 1820 },
  { tag: 'Embedded C', title: 'STM32 HAL vs bare metal: when should you use each approach?', replies: 38, views: 2340 },
  { tag: 'Python', title: 'Using MicroPython on ESP32 for IoT sensor dashboards — complete guide', replies: 17, views: 1120 },
  { tag: 'Projects', title: 'Built a 4-layer USB-C power delivery board — sharing design files and learnings', replies: 52, views: 3900 },
]

const TAG_COLORS: Record<string, string> = {
  'PCB Design': 'bg-purple-50 text-purple-700 border-purple-100',
  'Embedded C': 'bg-blue-50 text-blue-700 border-blue-100',
  'Python': 'bg-yellow-50 text-yellow-700 border-yellow-100',
  'Projects': 'bg-green-50 text-green-700 border-green-100',
}

export default function CommunityPage() {
  return (
    <div className="min-h-screen bg-[#F5F7FA]">

      {/* Hero */}
      <section className="bg-gradient-to-br from-[#071A30] to-[#0d2a4a] py-20 px-4 text-center">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-white/10 text-orange-300 text-xs font-semibold rounded-full border border-white/10 mb-6">
          <Users size={13} /> LogicEMB Community
        </div>
        <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">Build Together, Grow Together</h1>
        <p className="text-gray-400 text-lg mb-10 max-w-2xl mx-auto">
          Connect with 12,000+ engineers, share your projects, ask questions, and collaborate on open-source hardware and software.
        </p>
        <div className="flex flex-wrap justify-center gap-4 mb-12">
          <Link href="#join"
            className="inline-flex items-center gap-2 px-6 py-3.5 bg-gradient-to-r from-[#F4511E] to-[#BF360C] text-white font-bold rounded-xl hover:brightness-105 transition-all shadow-lg">
            Join the Community <ArrowRight size={16} />
          </Link>
          <Link href="#discussions"
            className="inline-flex items-center gap-2 px-6 py-3.5 bg-white/10 border border-white/20 text-white font-semibold rounded-xl hover:bg-white/20 transition-all">
            Browse Discussions
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-3xl mx-auto">
          {STATS.map((s) => (
            <div key={s.label} className="bg-white/5 border border-white/10 rounded-2xl px-4 py-5">
              <p className="text-2xl font-bold text-white">{s.value}</p>
              <p className="text-xs text-gray-400 mt-1">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Channels */}
      <section id="join" className="py-16 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-2xl font-bold text-[#071A30] mb-2">Join the Conversation</h2>
            <p className="text-gray-500 text-sm">Pick your preferred platform and connect with the community</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {CHANNELS.map((c) => (
              <div key={c.name} className={`bg-white rounded-2xl border shadow-sm p-6 flex flex-col ${c.color}`}>
                <div className="w-12 h-12 rounded-2xl bg-white shadow-sm flex items-center justify-center mb-4">
                  {c.icon}
                </div>
                <h3 className="text-base font-bold text-[#071A30] mb-2">{c.name}</h3>
                <p className="text-xs text-gray-500 leading-relaxed mb-4 flex-1">{c.desc}</p>
                <p className="text-xs font-semibold text-gray-400 mb-4">{c.members}</p>
                <a href={c.href}
                  className={`inline-flex items-center justify-center gap-2 py-2.5 text-white text-sm font-semibold rounded-xl transition-all ${c.btnColor}`}>
                  {c.cta} <ArrowRight size={14} />
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Popular topics + recent discussions */}
      <section id="discussions" className="py-10 px-4 bg-white border-t border-gray-100">
        <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Topics */}
          <div>
            <h2 className="text-lg font-bold text-[#071A30] mb-5">Popular Topics</h2>
            <div className="space-y-2">
              {TOPICS.map((t) => (
                <div key={t.name} className="flex items-center justify-between p-3.5 bg-[#F5F7FA] rounded-xl border border-gray-100 hover:border-orange-100 transition-colors cursor-pointer group">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-orange-50 flex items-center justify-center text-[#E65100] group-hover:bg-orange-100 transition-colors">
                      {t.icon}
                    </div>
                    <span className="text-sm font-semibold text-[#071A30]">{t.name}</span>
                  </div>
                  <span className="text-xs text-gray-400">{t.posts.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Recent discussions */}
          <div className="lg:col-span-2">
            <h2 className="text-lg font-bold text-[#071A30] mb-5">Featured Discussions</h2>
            <div className="space-y-3">
              {DISCUSSIONS.map((d, i) => (
                <div key={i} className="p-5 bg-[#F5F7FA] rounded-2xl border border-gray-100 hover:border-orange-100 hover:shadow-sm transition-all cursor-pointer">
                  <span className={`inline-block text-xs font-semibold px-2.5 py-0.5 rounded-full border mb-2 ${TAG_COLORS[d.tag] || 'bg-gray-50 text-gray-600 border-gray-100'}`}>
                    {d.tag}
                  </span>
                  <p className="text-sm font-semibold text-[#071A30] leading-snug mb-3">{d.title}</p>
                  <div className="flex items-center gap-4 text-xs text-gray-400">
                    <span className="flex items-center gap-1"><MessageSquare size={12} /> {d.replies} replies</span>
                    <span>{d.views.toLocaleString()} views</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Guidelines */}
      <section className="py-14 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-2xl font-bold text-[#071A30] mb-2">Community Guidelines</h2>
            <p className="text-gray-500 text-sm">We want this to be a safe, helpful, and inclusive space for all engineers.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {GUIDELINES.map((g) => (
              <div key={g.no} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 flex gap-4">
                <span className="text-2xl font-bold text-orange-100 shrink-0">{g.no}</span>
                <div>
                  <h3 className="text-sm font-bold text-[#071A30] mb-1">{g.title}</h3>
                  <p className="text-xs text-gray-500 leading-relaxed">{g.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-14 px-4 bg-gradient-to-r from-[#F4511E] via-[#E65100] to-[#BF360C]">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-2xl font-bold text-white mb-3">Ready to join the community?</h2>
          <p className="text-orange-100 text-sm mb-6">Start contributing, learning, and connecting with engineers worldwide.</p>
          <Link href="/signup"
            className="inline-flex items-center gap-2 px-8 py-3.5 bg-white text-[#E65100] font-bold rounded-xl hover:bg-orange-50 transition-all shadow-md">
            Create Free Account <ArrowRight size={16} />
          </Link>
        </div>
      </section>

    </div>
  )
}
