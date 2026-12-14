import Link from 'next/link'
import { Briefcase, MapPin, Clock, DollarSign, Users, TrendingUp, Heart, Zap, Award, Coffee } from 'lucide-react'

export default function CareersPage() {
  const openings = [
    {
      title: 'Senior Hardware Engineer',
      department: 'Hardware',
      location: 'Noida, India',
      type: 'Full-time',
      experience: '5+ years',
      description: 'Lead PCB design projects, mentor junior engineers, and develop educational content for multi-layer board design.',
    },
    {
      title: 'Embedded Systems Developer',
      department: 'Firmware',
      location: 'Remote',
      type: 'Full-time',
      experience: '3+ years',
      description: 'Develop bare-metal firmware for ARM Cortex-M microcontrollers and create tutorial content for embedded systems courses.',
    },
    {
      title: 'Content Creator - Electronics',
      department: 'Education',
      location: 'Hybrid',
      type: 'Full-time',
      experience: '2+ years',
      description: 'Create video tutorials, write technical articles, and develop hands-on projects for electronics learners.',
    },
    {
      title: 'Python Automation Engineer',
      department: 'Software',
      location: 'Remote',
      type: 'Full-time',
      experience: '3+ years',
      description: 'Build test automation frameworks, develop PySerial/PyVISA scripts, and create Python programming courses.',
    },
    {
      title: 'Technical Course Designer',
      department: 'Education',
      location: 'Noida, India',
      type: 'Full-time',
      experience: '4+ years',
      description: 'Design comprehensive course curricula for electronics and embedded systems with hands-on projects.',
    },
  ]

  const benefits = [
    {
      icon: <Heart className="text-[#E65100]" size={28} />,
      title: 'Health & Wellness',
      description: 'Comprehensive medical insurance and wellness programs for you and your family.',
    },
    {
      icon: <Clock className="text-[#E65100]" size={28} />,
      title: 'Flexible Hours',
      description: 'Work-life balance with flexible timing and remote work options.',
    },
    {
      icon: <TrendingUp className="text-[#E65100]" size={28} />,
      title: 'Career Growth',
      description: 'Continuous learning opportunities and clear career progression paths.',
    },
    {
      icon: <Award className="text-[#E65100]" size={28} />,
      title: 'Learning Budget',
      description: 'Annual budget for courses, conferences, and professional development.',
    },
    {
      icon: <Users className="text-[#E65100]" size={28} />,
      title: 'Great Team',
      description: 'Work with passionate engineers and educators who love what they do.',
    },
    {
      icon: <Coffee className="text-[#E65100]" size={28} />,
      title: 'Modern Office',
      description: 'State-of-the-art lab equipment and comfortable workspace.',
    },
  ]

  const values = [
    {
      title: 'Innovation',
      description: 'We encourage experimentation and creative problem-solving.',
    },
    {
      title: 'Quality',
      description: 'Everything we create is bench-tested and production-ready.',
    },
    {
      title: 'Collaboration',
      description: 'We believe in teamwork and knowledge sharing.',
    },
    {
      title: 'Impact',
      description: 'Your work helps thousands of engineers learn and grow.',
    },
  ]

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-[#071A30] to-[#0D2847] text-white py-16">
        <div className="max-w-[1280px] mx-auto px-6">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm px-3 py-1 rounded-full text-sm font-semibold mb-4">
              <Briefcase size={16} />
              <span>Join Our Team</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              Build the Future of Hardware Education
            </h1>
            <p className="text-lg text-gray-300 leading-relaxed">
              Join a team of passionate engineers and educators creating world-class electronics 
              and embedded systems education. Work on cutting-edge projects while helping thousands 
              of engineers learn and grow.
            </p>
          </div>
        </div>
      </section>

      {/* Why Work With Us */}
      <section className="py-14 bg-[#F9F9F9]">
        <div className="max-w-[1280px] mx-auto px-6">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold text-[#071A30] mb-3">Why Work at LogicEMB?</h2>
            <p className="text-gray-600">Benefits and perks of joining our team</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {benefits.map((benefit, idx) => (
              <div
                key={idx}
                className="bg-white p-6 rounded-xl border border-gray-200 hover:border-[#E65100] hover:shadow-lg transition-all"
              >
                <div className="w-12 h-12 rounded-full bg-[#FFF3E0] flex items-center justify-center mb-4">
                  {benefit.icon}
                </div>
                <h3 className="font-bold text-[#071A30] mb-2">{benefit.title}</h3>
                <p className="text-sm text-gray-600 leading-relaxed">{benefit.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Open Positions */}
      <section className="py-14 bg-white" id="openings">
        <div className="max-w-[1280px] mx-auto px-6">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold text-[#071A30] mb-3">Open Positions</h2>
            <p className="text-gray-600">Join our team in one of these roles</p>
          </div>
          <div className="max-w-4xl mx-auto space-y-5">
            {openings.map((job, idx) => (
              <div
                key={idx}
                className="bg-white border border-gray-200 rounded-xl p-6 hover:border-[#E65100] hover:shadow-lg transition-all"
              >
                <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 mb-4">
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-[#071A30] mb-2">{job.title}</h3>
                    <div className="flex flex-wrap gap-3 text-sm text-gray-600">
                      <span className="flex items-center gap-1">
                        <Briefcase size={14} />
                        {job.department}
                      </span>
                      <span className="flex items-center gap-1">
                        <MapPin size={14} />
                        {job.location}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock size={14} />
                        {job.type}
                      </span>
                    </div>
                  </div>
                  <div className="shrink-0">
                    <span className="inline-block px-3 py-1 bg-[#FFF3E0] text-[#E65100] text-sm font-semibold rounded-full">
                      {job.experience}
                    </span>
                  </div>
                </div>
                <p className="text-gray-600 leading-relaxed mb-4">{job.description}</p>
                <Link
                  href={`/careers/apply?position=${encodeURIComponent(job.title)}`}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#E65100] text-white font-semibold rounded-lg hover:bg-[#BF360C] transition-colors"
                >
                  Apply Now
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Our Values */}
      <section className="py-14 bg-[#F9F9F9]">
        <div className="max-w-[1280px] mx-auto px-6">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold text-[#071A30] mb-3">Our Core Values</h2>
            <p className="text-gray-600">What drives us every day</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-5xl mx-auto">
            {values.map((value, idx) => (
              <div key={idx} className="bg-white p-6 rounded-xl border border-gray-200 text-center">
                <h3 className="font-bold text-[#071A30] mb-2">{value.title}</h3>
                <p className="text-sm text-gray-600 leading-relaxed">{value.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Application Process */}
      <section className="py-14 bg-white">
        <div className="max-w-[1280px] mx-auto px-6">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold text-[#071A30] mb-3">Application Process</h2>
            <p className="text-gray-600">What to expect when you apply</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 max-w-5xl mx-auto">
            <div className="text-center">
              <div className="w-12 h-12 bg-[#E65100] text-white rounded-full flex items-center justify-center font-bold text-xl mx-auto mb-3">
                1
              </div>
              <h4 className="font-semibold text-[#071A30] mb-2">Apply Online</h4>
              <p className="text-sm text-gray-600">Submit your application and resume through our portal.</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-[#E65100] text-white rounded-full flex items-center justify-center font-bold text-xl mx-auto mb-3">
                2
              </div>
              <h4 className="font-semibold text-[#071A30] mb-2">Initial Review</h4>
              <p className="text-sm text-gray-600">Our team reviews your application within 5 business days.</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-[#E65100] text-white rounded-full flex items-center justify-center font-bold text-xl mx-auto mb-3">
                3
              </div>
              <h4 className="font-semibold text-[#071A30] mb-2">Interview</h4>
              <p className="text-sm text-gray-600">Technical and cultural fit interviews with the team.</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-[#E65100] text-white rounded-full flex items-center justify-center font-bold text-xl mx-auto mb-3">
                4
              </div>
              <h4 className="font-semibold text-[#071A30] mb-2">Offer</h4>
              <p className="text-sm text-gray-600">Receive your offer and join the team!</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-14 bg-gradient-to-br from-[#E65100] to-[#FF9418] text-white">
        <div className="max-w-[1280px] mx-auto px-6 text-center">
          <h2 className="text-3xl font-bold mb-4">Don't See Your Role?</h2>
          <p className="text-lg mb-8 max-w-2xl mx-auto">
            We're always looking for talented individuals. Send us your resume and we'll keep you in mind for future opportunities.
          </p>
          <Link
            href="/contact"
            className="inline-block px-6 py-3 bg-white text-[#E65100] font-semibold rounded-lg hover:bg-gray-100 transition-colors"
          >
            Get in Touch
          </Link>
        </div>
      </section>
    </div>
  )
}
