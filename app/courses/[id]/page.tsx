'use client'

import { useRouter } from 'next/navigation'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { BookOpen, Clock, PlayCircle, Award, Share2, ChevronDown, ChevronRight, Target, FileText } from 'lucide-react'
import { getCourseById, getChapters, getLessons, type CourseResponse, type ChapterResponse, type LessonResponse } from '@/lib/api/courses'
import { getCategories } from '@/lib/api/categories'
import { useAuth } from '@/lib/contexts/auth-context'

interface SyllabusModule { title: string; duration: string; lessons: string[] }
interface CourseDisplay {
  id: string; title: string; description: string; category: string; badge: string;
  modulesCount: number; lessonsCount: number; bannerGradient: string;
  syllabus: SyllabusModule[]; price: number
}

function mapApiToCourseDisplay(
  course: CourseResponse, chapters: ChapterResponse[], lessonsMap: Record<number, LessonResponse[]>, category: string,
): CourseDisplay {
  return {
    id: String(course.id), title: course.title, description: course.description ?? '', category,
    badge: course.price === 0 ? 'FREE COURSE' : `Rs. ${course.price.toLocaleString('en-IN')}`,
    modulesCount: chapters.length,
    lessonsCount: Object.values(lessonsMap).reduce((total, lessons) => total + lessons.length, 0),
    bannerGradient: 'linear-gradient(to right bottom, rgb(70, 100, 180), rgb(130, 160, 230))',
    syllabus: chapters.map((chapter) => ({
      title: chapter.title, duration: chapter.description ?? '',
      lessons: (lessonsMap[chapter.id] ?? []).map((lesson) => lesson.title),
    })),
    price: course.price,
  }
}

export default function CourseDetailPage({ params }: { params: { id: string } }) {
  const numericId = Number(params.id)
  const isLegacySlug = Number.isNaN(numericId)
  const { user, token, isLoading: authLoading } = useAuth()
  const router = useRouter()

  const [course, setCourse] = useState<CourseDisplay | null>(null)
  const [loading, setLoading] = useState(true)
  const [fetchError, setFetchError] = useState<string | null>(null)
  const [openModules, setOpenModules] = useState<number[]>([0])
  const [activeSection, setActiveSection] = useState('overview')

  useEffect(() => {
    if (isLegacySlug) {
      // Legacy slug IDs like 'cc-01' have no backend route — show 404
      setFetchError('Course not found.')
      setLoading(false)
      return
    }

    async function load() {
      try {
        const [courseData, chaptersData, categories] = await Promise.all([
          getCourseById(numericId),
          getChapters(numericId),
          getCategories(),
        ])

        // Fetch lessons for all chapters in parallel
        const lessonEntries = await Promise.all(
          chaptersData.map(async (ch) => {
            try {
              const lessons = await getLessons(ch.id)
              return [ch.id, lessons] as [number, LessonResponse[]]
            } catch {
              return [ch.id, []] as [number, LessonResponse[]]
            }
          })
        )
        const lessonsMap: Record<number, LessonResponse[]> = Object.fromEntries(lessonEntries)

        const category = categories.find((item) => item.id === courseData.category_id)?.name ?? 'Course'
        setCourse(mapApiToCourseDisplay(courseData, chaptersData, lessonsMap, category))
      } catch (err: unknown) {
        const e = err as { status?: number; message?: string }
        if (e?.status === 404) {
          setFetchError('Course not found.')
        setLoading(false)
        } else {
          setFetchError(e?.message ?? 'Failed to load course.')
        }
      } finally {
        setLoading(false)
      }
    }

    load()
  }, [numericId, isLegacySlug])

  const toggleModule = (index: number) => {
    setOpenModules((prev) =>
      prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index]
    )
  }

  const scrollToSection = (id: string) => {
    setActiveSection(id)
    const element = document.getElementById(id)
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-[#E65100] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-500 text-sm">Loading course...</p>
        </div>
      </div>
    )
  }

  if (fetchError) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center max-w-sm">
          <p className="text-red-600 font-normal mb-2">Failed to load course</p>
          <p className="text-gray-500 text-sm">{fetchError}</p>
          <Link href="/courses" className="mt-4 inline-block text-[#E65100] text-sm hover:underline">
            ← Back to courses
          </Link>
        </div>
      </div>
    )
  }

  if (!course) {
    return null
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Banner */}
      <section
        className="relative h-[280px] flex items-end pb-8"
        style={{ background: course.bannerGradient }}
      >
        <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
        <div className="max-w-[1280px] mx-auto px-6 relative z-10 w-full">
          <div className="max-w-4xl">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-white/20 backdrop-blur-sm text-white">
                {course.category}
              </span>
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-[#E65100] text-white">
                {course.badge}
              </span>
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-white mb-3 leading-tight drop-shadow-lg">
              {course.title}
            </h1>
            <p className="text-white/90 text-base leading-relaxed drop-shadow-sm">
              {course.description}
            </p>
            <div className="flex flex-wrap items-center gap-4 mt-5 text-sm text-white/90">
              <span>{course.price === 0 ? 'Free' : `Rs. ${course.price.toLocaleString('en-IN')}`}</span>
              <span>?</span>
              <span className="flex items-center gap-1.5"><BookOpen size={16} />{course.modulesCount} modules</span>
              <span>?</span>
              <span className="flex items-center gap-1.5"><PlayCircle size={16} />{course.lessonsCount} lessons</span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content with Sidebar */}
      <div className="max-w-[1280px] mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-[280px,1fr] gap-8">
          {/* Left Sidebar Navigation - STICKY */}
          <aside className="lg:sticky lg:top-20 h-fit">
            <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
              <div className="bg-gradient-to-r from-[#071A30] to-[#0D2847] text-white p-4">
                <h3 className="font-bold text-sm flex items-center gap-2">
                  <BookOpen size={18} />
                  Course Navigation
                </h3>
              </div>
              <nav className="p-2">
                <button
                  onClick={() => scrollToSection('overview')}
                  className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-normal transition-colors flex items-center gap-2 ${
                    activeSection === 'overview'
                      ? 'bg-[#E65100] text-white'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <Target size={16} />
                  Overview
                </button>
                {course.syllabus.length > 0 && (
                  <button
                    onClick={() => scrollToSection('syllabus')}
                    className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-normal transition-colors flex items-center gap-2 ${
                      activeSection === 'syllabus'
                        ? 'bg-[#E65100] text-white'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <FileText size={16} />
                    Course Syllabus
                  </button>
                )}
              </nav>

              {/* Enroll CTA in Sidebar */}
              <div className="p-4 bg-gray-50 border-t border-gray-200">
                <button
                  onClick={() => {
                    if (authLoading || !user || !token) {
                      router.push(`/login?redirect=${encodeURIComponent(course.price > 0 ? `/checkout/${params.id}` : `/courses/${params.id}/enroll`)}`)
                    } else {
                      router.push(course.price > 0 ? `/checkout/${params.id}` : `/courses/${params.id}/enroll`)
                    }
                  }}
                  disabled={authLoading}
                  className="w-full py-3 bg-gradient-to-r from-[#F4511E] via-[#E65100] to-[#BF360C] text-white font-bold rounded-lg shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  <PlayCircle size={20} />
                  {course.price === 0 ? 'Enroll Free Now' : `Buy Now — ₹${course.price.toLocaleString('en-IN')}`}
                </button>
                <div className="flex items-center justify-center gap-3 mt-3 text-xs text-gray-500">
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(window.location.href)
                      alert('Link copied!')
                    }}
                    className="flex items-center gap-1 hover:text-[#E65100]"
                  >
                    <Share2 size={14} />
                    Share
                  </button>
                </div>
              </div>
            </div>
          </aside>

          {/* Main Content Area */}
          <main className="space-y-10">
            {/* Overview Section */}
            <section id="overview" className="scroll-mt-20">
              <h2 className="text-2xl font-bold text-[#071A30] mb-4 pb-2 border-b-2 border-[#E65100]">
                Course Overview
              </h2>
              <div className="prose prose-lg max-w-none text-gray-700 leading-relaxed space-y-4">
                <p>{course.description}</p>

              </div>

              {/* Course data from the admin curriculum */}
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-6">
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-center">
                  <BookOpen className="mx-auto text-blue-600 mb-2" size={24} />
                  <p className="text-2xl font-bold text-blue-900">{course.modulesCount}</p>
                  <p className="text-xs text-blue-700 mt-1">Modules</p>
                </div>
                <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
                  <PlayCircle className="mx-auto text-green-600 mb-2" size={24} />
                  <p className="text-2xl font-bold text-green-900">{course.lessonsCount}</p>
                  <p className="text-xs text-green-700 mt-1">Lessons</p>
                </div>
                <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 text-center">
                  <Award className="mx-auto text-orange-600 mb-2" size={24} />
                  <p className="text-2xl font-bold text-orange-900">{course.price === 0 ? 'Free' : `Rs. ${course.price.toLocaleString('en-IN')}`}</p>
                  <p className="text-xs text-orange-700 mt-1">Course fee</p>
                </div>
              </div>
            </section>

            {/* What You'll Learn */}

            {/* Course Syllabus */}
            {course.syllabus.length > 0 && (
              <section id="syllabus" className="scroll-mt-20">
                <h2 className="text-2xl font-bold text-[#071A30] mb-4 pb-2 border-b-2 border-[#E65100]">
                  Complete Course Syllabus
                </h2>
                <div className="space-y-3">
                  {course.syllabus.map((module, idx) => (
                    <div
                      key={idx}
                      className="border border-gray-200 rounded-lg overflow-hidden bg-white shadow-sm"
                    >
                      <button
                        onClick={() => toggleModule(idx)}
                        className="w-full px-5 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors"
                      >
                        <div className="flex items-center gap-3 text-left flex-1">
                          <span className="w-8 h-8 rounded-full bg-[#E65100] text-white flex items-center justify-center font-bold text-sm shrink-0">
                            {idx + 1}
                          </span>
                          <div className="flex-1">
                            <h3 className="font-bold text-[#071A30] text-base">{module.title}</h3>
                            <p className="text-xs text-gray-500 mt-1 flex items-center gap-1.5">
                              <Clock size={12} />
                              {module.duration || 'Self-Paced'} · {module.lessons.length} lesson{module.lessons.length !== 1 ? 's' : ''}
                            </p>
                          </div>
                        </div>
                        {openModules.includes(idx) ? (
                          <ChevronDown size={20} className="text-gray-400 shrink-0" />
                        ) : (
                          <ChevronRight size={20} className="text-gray-400 shrink-0" />
                        )}
                      </button>

                      {openModules.includes(idx) && (
                        <div className="px-5 pb-4 pt-2 bg-gray-50 border-t border-gray-200">
                          {module.lessons.length > 0 ? (
                            <ul className="space-y-2">
                              {module.lessons.map((lesson, lessonIdx) => (
                                <li
                                  key={lessonIdx}
                                  className="flex items-start gap-2 text-sm text-gray-700 py-2 hover:text-[#E65100] cursor-pointer"
                                >
                                  <PlayCircle size={16} className="shrink-0 mt-0.5 text-[#E65100]" />
                                  <span>{lesson}</span>
                                </li>
                              ))}
                            </ul>
                          ) : (
                            <p className="text-xs text-gray-400 py-2">No lessons available yet.</p>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Prerequisites */}


            {/* Enrollment CTA Bottom */}
            <section className="bg-gradient-to-r from-[#071A30] via-[#0D2847] to-[#071A30] text-white rounded-2xl p-8 text-center">
              <h2 className="text-2xl font-bold mb-3">Ready to Start Learning?</h2>
              <p className="text-gray-300 mb-6 max-w-2xl mx-auto">
                Enroll to access the lessons and curriculum for this course.
              </p>
              <button
                onClick={() => {
                  if (authLoading || !user || !token) {
                    router.push(`/login?redirect=${encodeURIComponent(course.price > 0 ? `/checkout/${params.id}` : `/courses/${params.id}/enroll`)}`)
                  } else {
                    router.push(course.price > 0 ? `/checkout/${params.id}` : `/courses/${params.id}/enroll`)
                  }
                }}
                disabled={authLoading}
                className="px-8 py-4 bg-gradient-to-r from-[#F4511E] via-[#E65100] to-[#BF360C] text-white font-bold rounded-lg shadow-xl hover:shadow-2xl transition-all text-lg flex items-center justify-center gap-2 mx-auto disabled:opacity-60">
                <PlayCircle size={24} />
                {course.price === 0
                  ? 'Enroll in This Course — 100% Free'
                  : `Buy Now — ₹${course.price.toLocaleString('en-IN')}`}
              </button>
              <p className="text-xs text-gray-400 mt-4">
                No credit card required · Instant access · Certificate upon completion
              </p>
            </section>
          </main>
        </div>
      </div>
    </div>
  )
}
