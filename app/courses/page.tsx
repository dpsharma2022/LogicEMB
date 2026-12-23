'use client'

import { useState, useEffect, useMemo } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import {
  Search, BarChart2, Clock, BookOpen,
  TrendingUp, ArrowRight, ShieldCheck, Cpu, GraduationCap
} from 'lucide-react'
import { apiRequest } from '@/lib/api-client'
import { useAuth } from '@/lib/contexts/auth-context'

const CATEGORIES = ['All', 'PCB Design', 'Embedded Systems', 'Python', 'Electronics', 'Microcontrollers', 'IoT', 'JavaScript']
const LEVELS = ['All Levels', 'Beginner', 'Intermediate', 'Advanced']

interface Course {
  id: number
  title: string
  slug: string
  description: string | null
  thumbnail_url: string | null
  price: number
  is_published: boolean
  category_id: number | null
  instructor_id: number
}

const GRADIENT_POOL = [
  'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
  'linear-gradient(135deg, #0d1b2a 0%, #1b4332 50%, #2d6a4f 100%)',
  'linear-gradient(135deg, #2d1b69 0%, #11998e 100%)',
  'linear-gradient(135deg, #1a0533 0%, #4a0080 50%, #7b2d8b 100%)',
  'linear-gradient(135deg, #0f2027 0%, #203a43 50%, #2c5364 100%)',
  'linear-gradient(135deg, #870000 0%, #190a05 100%)',
]

function getCourseGradient(id: number) {
  return GRADIENT_POOL[id % GRADIENT_POOL.length]
}

export default function CoursesPage() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const { user, token, isLoading: authLoading } = useAuth()

  const [courses, setCourses] = useState<Course[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [selectedLevel, setSelectedLevel] = useState('All Levels')
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    apiRequest<Course[]>('/courses/')
      .then((data) => setCourses(Array.isArray(data) ? data : []))
      .catch(() => setCourses([]))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    const q = searchParams.get('q')
    if (q) setSearchQuery(q)
  }, [searchParams])

  const filtered = useMemo(() => {
    return courses.filter((c) => {
      const matchesSearch = !searchQuery ||
        c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (c.description ?? '').toLowerCase().includes(searchQuery.toLowerCase())
      return matchesSearch
    })
  }, [courses, searchQuery])

  const handleEnroll = (course: Course) => {
    const destination = course.price > 0 ? `/checkout/${course.id}` : `/courses/${course.id}/enroll`
    if (user && token) {
      router.push(destination)
    } else {
      router.push(`/login?redirect=${encodeURIComponent(destination)}`)
    }
  }

  return (
    <div className="w-full bg-[#FAFAFA] min-h-screen">

      {/* HERO */}
      <section className="bg-[#071A30] text-white py-16 border-b border-gray-800">
        <div className="max-w-[1280px] mx-auto px-6">
          <div className="max-w-3xl">
            <h1 className="text-3xl md:text-5xl font-bold tracking-tight leading-tight">
              Master Electronics & Firmware Engineering
            </h1>
            <p className="text-gray-300 mt-4 text-base md:text-lg leading-relaxed">
              Structured courses designed by practicing engineers. From bare-metal firmware and PCB design to Python automation and IoT systems.
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8 pt-8 border-t border-gray-700/60">
              {[
                { val: `${courses.length}+`, label: 'Courses' },
                { val: '50K+', label: 'Active Learners' },
                { val: '100%', label: 'Free & Open Access' },
                { val: 'Verified', label: 'Lab-Tested Content' },
              ].map((s) => (
                <div key={s.label}>
                  <p className="text-2xl font-bold text-[#FF9418]">{s.val}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{s.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* FILTER BAR */}
      <section className="sticky top-14 z-30 bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-[1280px] mx-auto px-6 py-4">
          <div className="flex flex-col lg:flex-row gap-4 items-stretch lg:items-center justify-between">
            <div className="flex items-center gap-2 overflow-x-auto pb-2 lg:pb-0 scrollbar-none">
              {CATEGORIES.map((cat) => (
                <button key={cat} onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                    selectedCategory === cat ? 'bg-[#E65100] text-white shadow-sm' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}>
                  {cat}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-3">
              <div className="relative flex-1 sm:w-64">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input type="text" placeholder="Search courses..." value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-1.5 text-xs border border-gray-300 rounded-lg focus:outline-none focus:border-[#E65100]" />
              </div>
              <select value={selectedLevel} onChange={(e) => setSelectedLevel(e.target.value)}
                className="px-3 py-1.5 text-xs border border-gray-300 rounded-lg bg-white focus:outline-none focus:border-[#E65100]">
                {LEVELS.map((l) => <option key={l}>{l}</option>)}
              </select>
            </div>
          </div>
        </div>
      </section>

      {/* COURSES GRID */}
      <section className="py-12">
        <div className="max-w-[1280px] mx-auto px-6">

          {/* Loading */}
          {loading && (
            <div className="flex items-center justify-center py-20">
              <div className="w-10 h-10 border-4 border-[#E65100] border-t-transparent rounded-full animate-spin" />
            </div>
          )}

          {/* Empty state */}
          {!loading && courses.length === 0 && (
            <div className="bg-white rounded-2xl border border-gray-200 p-16 text-center max-w-lg mx-auto">
              <div className="w-20 h-20 rounded-2xl bg-orange-50 flex items-center justify-center mx-auto mb-6">
                <GraduationCap size={36} className="text-[#E65100]" />
              </div>
              <h3 className="text-xl font-bold text-[#071A30] mb-2">Courses Coming Soon</h3>
              <p className="text-sm text-gray-500 mb-6">
                Our team is building world-class courses. Subscribe to get notified when new courses launch.
              </p>
              <Link href="/newsletter"
                className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-[#F4511E] to-[#BF360C] text-white font-semibold rounded-xl hover:brightness-105 transition-all">
                Get Notified <ArrowRight size={15} />
              </Link>
            </div>
          )}

          {/* No search results */}
          {!loading && courses.length > 0 && filtered.length === 0 && (
            <div className="bg-white rounded-xl border border-gray-200 p-12 text-center max-w-md mx-auto">
              <BookOpen size={48} className="mx-auto text-gray-300 mb-3" />
              <h3 className="text-lg font-semibold text-[#071A30]">No courses found</h3>
              <p className="text-sm text-gray-500 mt-1">Try adjusting your search.</p>
              <button onClick={() => setSearchQuery('')}
                className="mt-4 px-4 py-2 bg-[#E65100] text-white text-xs font-medium rounded-lg hover:bg-[#BF360C]">
                Clear Search
              </button>
            </div>
          )}

          {/* Grid */}
          {!loading && filtered.length > 0 && (
            <>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-[#071A30]">
                  {filtered.length} {filtered.length === 1 ? 'Course' : 'Courses'}
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filtered.map((course) => (
                  <article key={course.id}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_3px_14px_rgba(7,26,48,0.04)] transition-all duration-300 hover:-translate-y-1 hover:border-slate-300 hover:shadow-[0_18px_40px_rgba(7,26,48,0.12)]">

                    {/* Course cover */}
                    <Link href={`/courses/${course.id}`} aria-label={`View ${course.title}`} className="relative block h-[210px] overflow-hidden"
                      style={{ background: getCourseGradient(course.id) }}>
                      {course.thumbnail_url ? (
                        <Image src={course.thumbnail_url} alt={course.title} fill
                          className="object-cover transition-transform duration-500 group-hover:scale-105" sizes="400px" unoptimized />
                      ) : null}
                      <div className="absolute inset-0 bg-gradient-to-t from-[#071A30]/95 via-[#071A30]/25 to-[#071A30]/5" />
                      <div className="absolute inset-x-0 top-0 flex items-start justify-between p-4">
                        <span className="rounded-full border border-white/20 bg-white/95 px-3 py-1.5 text-xs font-bold text-[#071A30] shadow-sm backdrop-blur">
                          {course.price === 0 ? 'Free' : `₹${course.price.toLocaleString('en-IN')}`}
                        </span>
                        <span className="rounded-full border border-white/20 bg-[#071A30]/45 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-white backdrop-blur-sm">Course</span>
                      </div>
                      <h3 className="absolute inset-x-0 bottom-0 z-10 line-clamp-2 px-5 pb-5 text-xl font-bold leading-snug tracking-tight text-white drop-shadow-sm">
                        {course.title}
                      </h3>
                    </Link>

                    {/* Body */}
                    <div className="flex flex-1 flex-col p-5">
                      <p className="mb-5 line-clamp-2 min-h-[2.75rem] text-sm leading-6 text-slate-600">
                        {course.description ?? 'No description available.'}
                      </p>

                      <div className="mb-5 flex items-center gap-2.5">
                        <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-50 px-2.5 py-2 text-xs font-medium text-slate-600 ring-1 ring-inset ring-slate-100">
                          <Clock size={14} className="text-[#E65100]" /> Self-paced
                        </span>
                        <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-50 px-2.5 py-2 text-xs font-medium text-slate-600 ring-1 ring-inset ring-slate-100">
                          <BarChart2 size={14} className="text-[#E65100]" /> Beginner
                        </span>
                      </div>

                      <div className="mt-auto flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
                        <Link href={`/courses/${course.id}`}
                          className="inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-slate-600 transition-colors hover:text-[#E65100]">
                          Course details <ArrowRight size={14} />
                        </Link>
                        <button onClick={() => handleEnroll(course)} disabled={authLoading}
                          className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-[#E65100] px-4 text-sm font-semibold text-white shadow-sm shadow-orange-900/10 transition-all hover:bg-[#BF360C] hover:shadow-md disabled:cursor-wait disabled:opacity-60">
                          {course.price === 0 ? 'Enroll free' : 'Buy course'} <ArrowRight size={15} />
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </>
          )}
        </div>
      </section>

      {/* WHY SECTION */}
      <section className="py-14 bg-white border-t border-gray-200">
        <div className="max-w-[1280px] mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h2 className="text-2xl font-bold text-[#071A30]">Why Learn with LogicEMB?</h2>
            <p className="text-sm text-gray-600 mt-2">Curricula that bridge physics with firmware — theory and hands-on together.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { icon: <Cpu size={22} />, title: 'Silicon-to-Screen', desc: "We don't skip the hardware layer. Understand register architectures alongside modern C and Python." },
              { icon: <ShieldCheck size={22} />, title: 'Bench-Tested', desc: 'Every project and schematic has been fabricated and validated on bench oscilloscopes.' },
              { icon: <TrendingUp size={22} />, title: 'Industry Standards', desc: 'IPC-2221 design rules, MISRA C firmware practices, and automated test harnesses from day one.' },
            ].map((f) => (
              <div key={f.title} className="p-6 rounded-xl border border-gray-200 bg-gray-50/50">
                <div className="w-10 h-10 rounded-lg bg-[#E65100]/10 text-[#E65100] flex items-center justify-center mb-4">{f.icon}</div>
                <h3 className="font-bold text-[#071A30] text-base mb-2">{f.title}</h3>
                <p className="text-xs text-gray-600 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

    </div>
  )
}
