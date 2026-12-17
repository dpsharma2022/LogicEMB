'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { BookOpen, Clock, ChevronRight, Search, GraduationCap, ArrowRight, Award } from 'lucide-react'
import { useAuth } from '@/lib/contexts/auth-context'
import { useSession } from 'next-auth/react'
import { apiRequest } from '@/lib/api-client'

interface EnrolledCourse {
  id: number
  courseId: number
  courseTitle: string
  thumbnail_url: string | null
  price: number
  enrolledAt: string
  progress: number
}

export default function MyCoursesPage() {
  const { user, token, isLoading } = useAuth()
  const { status: sessionStatus } = useSession()
  const router = useRouter()
  const [courses, setCourses] = useState<EnrolledCourse[]>([])
  const [coursesLoading, setCoursesLoading] = useState(false)
  const [search, setSearch] = useState('')

  // Both auth systems must finish loading before we decide to redirect
  const authLoading = isLoading || sessionStatus === 'loading'

  useEffect(() => {
    if (authLoading) return
    if (!user && sessionStatus !== 'authenticated') {
      router.push('/login?redirect=/my-courses')
    }
  }, [authLoading, user, sessionStatus, router])

  // Fetch enrollments once we have token
  useEffect(() => {
    if (!token) return
    setCoursesLoading(true)
    apiRequest<{ data: { enrollments: EnrolledCourse[] } }>('/enrollments/my', { token })
      .then((res) => setCourses(res.data?.enrollments ?? []))
      .catch(() => setCourses([]))
      .finally(() => setCoursesLoading(false))
  }, [token])

  // Show spinner while auth or courses are loading
  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#F5F7FA] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-[#E65100] border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!user) return null

  const filtered = courses.filter((c) =>
    c.courseTitle.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="min-h-screen bg-[#F5F7FA] py-10 px-4">
      <div className="max-w-4xl mx-auto space-y-6">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#071A30]">My Courses</h1>
            <p className="text-sm text-gray-500 mt-1">
              {coursesLoading ? 'Loading...' : courses.length > 0
                ? `${courses.length} course${courses.length > 1 ? 's' : ''} enrolled`
                : 'Your learning journey starts here'}
            </p>
          </div>
          <Link href="/courses"
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-[#F4511E] to-[#BF360C] text-white text-sm font-semibold rounded-xl shadow-sm hover:shadow-md hover:brightness-105 transition-all shrink-0">
            Browse Courses <ArrowRight size={15} />
          </Link>
        </div>

        {/* Search */}
        {courses.length > 0 && (
          <div className="relative">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
            <input type="text" placeholder="Search your courses..." value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-11 pr-4 py-3 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#E65100] focus:ring-4 focus:ring-orange-50 transition-all" />
          </div>
        )}

        {/* Loading courses */}
        {coursesLoading && (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-12 flex items-center justify-center">
            <div className="w-8 h-8 border-4 border-[#E65100] border-t-transparent rounded-full animate-spin" />
          </div>
        )}

        {/* Empty state */}
        {!coursesLoading && courses.length === 0 && (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm px-8 py-16 text-center">
            <div className="w-20 h-20 rounded-2xl bg-orange-50 border border-orange-100 flex items-center justify-center mx-auto mb-6">
              <GraduationCap size={36} className="text-[#E65100]" />
            </div>
            <h2 className="text-xl font-bold text-[#071A30] mb-2">No courses yet</h2>
            <p className="text-gray-500 text-sm max-w-sm mx-auto mb-8">
              You haven&apos;t enrolled in any courses yet. Explore our library and start learning today.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link href="/courses"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-[#F4511E] to-[#BF360C] text-white font-semibold rounded-xl shadow-sm hover:brightness-105 transition-all">
                <BookOpen size={16} /> Explore Courses
              </Link>
              <Link href="/tutorials"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 border border-gray-200 text-gray-700 font-semibold rounded-xl hover:bg-gray-50 transition-all">
                Browse Tutorials
              </Link>
            </div>
          </div>
        )}

        {/* Course list */}
        {!coursesLoading && filtered.length > 0 && (
          <div className="grid gap-4">
            {filtered.map((course) => (
              <div key={course.id}
                className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex gap-5 hover:shadow-md transition-shadow">
                <div className="w-24 h-20 rounded-xl bg-gradient-to-br from-orange-50 to-orange-100 flex items-center justify-center shrink-0 overflow-hidden">
                  {course.thumbnail_url ? (
                    <Image src={course.thumbnail_url} alt={course.courseTitle}
                      width={96} height={80} className="w-full h-full object-cover" />
                  ) : (
                    <BookOpen size={28} className="text-[#E65100]" />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-[#071A30] text-sm leading-snug mb-3">
                    {course.courseTitle}
                  </h3>
                  <div className="mb-3">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs text-gray-400">Progress</span>
                      <span className="text-xs font-semibold text-[#E65100]">{course.progress}%</span>
                    </div>
                    <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-[#F4511E] to-[#BF360C] rounded-full"
                        style={{ width: `${course.progress}%` }} />
                    </div>
                  </div>
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div className="flex items-center gap-3 text-xs text-gray-400">
                      <span className="flex items-center gap-1">
                        <Clock size={12} />
                        {new Date(course.enrolledAt).toLocaleDateString('en-IN', {
                          day: 'numeric', month: 'short', year: 'numeric'
                        })}
                      </span>
                      {course.progress === 100 && (
                        <Link href={`/certificate/${course.courseId}`}
                          className="flex items-center gap-1 text-[#E65100] font-medium">
                          <Award size={12} /> Certificate
                        </Link>
                      )}
                    </div>
                    <Link href={`/courses/${course.courseId}/learn`}
                      className="flex items-center gap-1 text-xs font-semibold text-[#E65100] hover:text-[#BF360C] transition-colors">
                      {course.progress === 0 ? 'Start Learning' : 'Continue'} <ChevronRight size={13} />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {!coursesLoading && courses.length > 0 && filtered.length === 0 && (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm px-8 py-12 text-center">
            <p className="text-gray-500 text-sm">No courses match &quot;{search}&quot;</p>
            <button onClick={() => setSearch('')}
              className="mt-3 text-sm text-[#E65100] font-medium hover:underline">
              Clear search
            </button>
          </div>
        )}

      </div>
    </div>
  )
}
