import Image from 'next/image'
import Link from 'next/link'
import { Target, Users, Award, TrendingUp, BookOpen, Cpu, Zap, Shield } from 'lucide-react'

export default function AboutPage() {
  const values = [
    {
      icon: <Target className="text-[#E65100]" size={32} />,
      title: 'Mission-Driven',
      description: 'Empowering engineers with practical, hands-on knowledge in electronics and embedded systems.',
    },
    {
      icon: <Shield className="text-[#E65100]" size={32} />,
      title: 'Quality First',
      description: 'All content is bench-tested and validated by practicing engineers before publication.',
    },
    {
      icon: <Users className="text-[#E65100]" size={32} />,
      title: 'Community Focused',
      description: 'Building a global community of hardware engineers learning and growing together.',
    },
    {
      icon: <Zap className="text-[#E65100]" size={32} />,
      title: 'Innovation',
      description: 'Staying at the forefront of embedded systems technology and PCB design practices.',
    },
  ]

  const stats = [
    { value: '50K+', label: 'Active Learners' },
    { value: '500+', label: 'Tutorials & Courses' },
    { value: '100+', label: 'Projects Completed' },
    { value: '95%', label: 'Satisfaction Rate' },
  ]

  const team = [
    {
      name: 'Hardware Engineering Team',
      role: 'PCB Design & Electronics',
      description: 'Experts in multi-layer PCB design, signal integrity, and power electronics.',
    },
    {
      name: 'Firmware Development Team',
      role: 'Embedded Systems',
      description: 'Specialized in ARM Cortex-M, bare-metal programming, and RTOS development.',
    },
    {
      name: 'Software Engineering Team',
      role: 'Automation & Testing',
      description: 'Focused on Python automation, test frameworks, and hardware-software integration.',
    },
  ]

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-[#071A30] to-[#0D2847] text-white py-16">
        <div className="max-w-[1280px] mx-auto px-6">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-4">About LogicEMB</h1>
            <p className="text-lg text-gray-300 leading-relaxed">
              We are a team of hardware engineers, firmware developers, and educators passionate about 
              making electronics and embedded systems education accessible to everyone.
            </p>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-14 bg-[#F9F9F9]">
        <div className="max-w-[1280px] mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {stats.map((stat, idx) => (
              <div key={idx} className="text-center">
                <p className="text-4xl font-bold text-[#E65100] mb-2">{stat.value}</p>
                <p className="text-gray-600">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Mission Section */}
      <section className="py-14 bg-white">
        <div className="max-w-[1280px] mx-auto px-6">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-10">
              <h2 className="text-3xl font-bold text-[#071A30] mb-4">Our Mission</h2>
              <p className="text-lg text-gray-600 leading-relaxed">
                LogicEMB was founded with a clear mission: to bridge the gap between theoretical knowledge 
                and practical hardware engineering skills. We believe that learning electronics, PCB design, 
                and embedded systems should be hands-on, project-based, and accessible to everyone.
              </p>
            </div>

            <div className="bg-gradient-to-br from-[#FFF3E0] to-[#FFE0B2] rounded-2xl p-8 border border-[#E65100]/20">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-[#E65100] rounded-lg flex items-center justify-center shrink-0">
                  <BookOpen className="text-white" size={24} />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-[#071A30] mb-2">Learning by Building</h3>
                  <p className="text-gray-700 leading-relaxed">
                    Every tutorial, course, and project on LogicEMB is designed with a hands-on approach. 
                    We don't just teach theory – we guide you through building real hardware, writing 
                    production-ready firmware, and debugging real-world problems.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-14 bg-[#F9F9F9]">
        <div className="max-w-[1280px] mx-auto px-6">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold text-[#071A30] mb-3">Our Core Values</h2>
            <p className="text-gray-600">What drives us every day</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map((value, idx) => (
              <div
                key={idx}
                className="bg-white p-6 rounded-xl border border-gray-200 hover:border-[#E65100] hover:shadow-lg transition-all text-center"
              >
                <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-[#FFF3E0] mb-4">
                  {value.icon}
                </div>
                <h3 className="font-bold text-[#071A30] mb-2">{value.title}</h3>
                <p className="text-sm text-gray-600 leading-relaxed">{value.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="py-14 bg-white">
        <div className="max-w-[1280px] mx-auto px-6">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold text-[#071A30] mb-3">Our Team</h2>
            <p className="text-gray-600">Experts across hardware, firmware, and software</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {team.map((member, idx) => (
              <div
                key={idx}
                className="bg-white p-6 rounded-xl border border-gray-200 hover:border-[#E65100] hover:shadow-lg transition-all"
              >
                <div className="w-16 h-16 bg-[#E65100]/10 rounded-full flex items-center justify-center mb-4 mx-auto">
                  <Cpu className="text-[#E65100]" size={32} />
                </div>
                <h3 className="font-bold text-[#071A30] text-center mb-1">{member.name}</h3>
                <p className="text-sm text-[#E65100] text-center mb-3 font-medium">{member.role}</p>
                <p className="text-sm text-gray-600 text-center leading-relaxed">{member.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* What Makes Us Different */}
      <section className="py-14 bg-[#F9F9F9]">
        <div className="max-w-[1280px] mx-auto px-6">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold text-[#071A30] mb-3">What Makes Us Different</h2>
            <p className="text-gray-600">Why engineers trust LogicEMB</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            <div className="bg-white p-6 rounded-xl border border-gray-200">
              <div className="w-12 h-12 bg-[#E65100]/10 rounded-lg flex items-center justify-center mb-4">
                <Cpu size={24} className="text-[#E65100]" />
              </div>
              <h3 className="font-bold text-[#071A30] mb-2">Silicon-to-Screen</h3>
              <p className="text-sm text-gray-600 leading-relaxed">
                We teach from the hardware up – register-level programming, schematic design, 
                and bench validation. No shortcuts, no black boxes.
              </p>
            </div>
            <div className="bg-white p-6 rounded-xl border border-gray-200">
              <div className="w-12 h-12 bg-[#E65100]/10 rounded-lg flex items-center justify-center mb-4">
                <Award size={24} className="text-[#E65100]" />
              </div>
              <h3 className="font-bold text-[#071A30] mb-2">Industry Standards</h3>
              <p className="text-sm text-gray-600 leading-relaxed">
                Every project follows IPC-2221 PCB rules, MISRA C firmware practices, 
                and production-ready development workflows.
              </p>
            </div>
            <div className="bg-white p-6 rounded-xl border border-gray-200">
              <div className="w-12 h-12 bg-[#E65100]/10 rounded-lg flex items-center justify-center mb-4">
                <TrendingUp size={24} className="text-[#E65100]" />
              </div>
              <h3 className="font-bold text-[#071A30] mb-2">Career-Focused</h3>
              <p className="text-sm text-gray-600 leading-relaxed">
                Our curriculum is designed for job readiness – build a portfolio of real hardware 
                projects that demonstrate your skills to employers.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-14 bg-gradient-to-br from-[#E65100] to-[#FF9418] text-white">
        <div className="max-w-[1280px] mx-auto px-6 text-center">
          <h2 className="text-3xl font-bold mb-4">Join Our Community</h2>
          <p className="text-lg mb-8 max-w-2xl mx-auto">
            Start learning electronics, PCB design, and embedded systems with our free courses and tutorials.
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Link
              href="/courses"
              className="px-6 py-3 bg-white text-[#E65100] font-semibold rounded-lg hover:bg-gray-100 transition-colors"
            >
              Browse Courses
            </Link>
            <Link
              href="/contact"
              className="px-6 py-3 border-2 border-white text-white font-semibold rounded-lg hover:bg-white/10 transition-colors"
            >
              Contact Us
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
