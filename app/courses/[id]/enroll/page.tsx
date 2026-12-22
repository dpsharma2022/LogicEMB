'use client'

import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'
import {
  CheckCircle2, Clock, BookOpen, Users, Lock,
  ArrowLeft, CreditCard, Shield, Award
} from 'lucide-react'
import { useAuth } from '@/lib/contexts/auth-context'
import { apiRequest, ApiError } from '@/lib/api-client'

interface CourseData {
  id: number
  title: string
  description: string | null
  price: number
  duration?: string
  level?: string
  modulesCount?: number
  whatYouWillLearn?: string[]
}

export default function EnrollPage() {
  const router = useRouter()
  const params = useParams()
  const { user, token, isLoading } = useAuth()

  const [course, setCourse] = useState<CourseData | null>(null)
  const [courseLoading, setCourseLoading] = useState(true)
  const [enrolling, setEnrolling] = useState(false)
  const [enrolled, setEnrolled] = useState(false)

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isLoading && (!user || !token)) {
      router.push(`/login?redirect=/courses/${params.id}/enroll`)
    }
  }, [isLoading, user, token, router, params.id])

  // Load course from API
  useEffect(() => {
    const id = params.id as string
    if (!id) return
    if (!isNaN(Number(id))) {
      // Backend returns plain CourseData, not wrapped in { data: ... }
      apiRequest<CourseData>(`/courses/${id}`)
        .then((res) => setCourse(res))
        .catch(() => setCourse({ id: Number(id), title: 'Course', description: null, price: 0 }))
        .finally(() => setCourseLoading(false))
    } else {
      router.push('/courses')
    }
  }, [params.id, router])

  const handleEnroll = async () => {
    if (course && course.price > 0) {
      router.push(`/checkout/${params.id}`)
      return
    }
    if (!user || !token) {
      router.push(`/login?redirect=/courses/${params.id}/enroll`)
      return
    }
    setEnrolling(true)
    try {
      await apiRequest(`/enrollments/${params.id}`, {
        method: 'POST',
        token: token ?? undefined,
      })
      setEnrolled(true)
      setTimeout(() => router.push('/my-courses'), 1500)
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.status === 401) {
          // Token expired — clear and re-login
          localStorage.removeItem('logicemb_token')
          localStorage.removeItem('logicemb_user')
          localStorage.removeItem('logicemb_token_expiry')
          router.push(`/login?redirect=/courses/${params.id}/enroll`)
        } else {
          alert(err.message)
        }
      } else {
        alert('Enrollment failed. Please try again.')
      }
    } finally {
      setEnrolling(false)
    }
  }

  if (isLoading || courseLoading) {
    return (
      <div className="min-h-screen bg-[#F5F7FA] flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-[#E65100] border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!user || !token) return null
  if (!course) return null

  const isFree = course.price === 0

  return (
    <div className="min-h-screen bg-[#F5F7FA]">
      <div className="bg-white border-b border-gray-100">
        <div className="max-w-5xl mx-auto px-6 py-4">
          <Link href={`/courses/${params.id}`}
            className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-[#E65100] transition-colors">
            <ArrowLeft size={16} /> Back to Course
          </Link>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* Left */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8">
              <h1 className="text-2xl font-bold text-[#071A30] mb-2">Enroll in Course</h1>
              <h2 className="text-lg font-semibold text-gray-700 mb-4">{course.title}</h2>
              {course.description && (
                <p className="text-gray-500 text-sm leading-relaxed mb-6">{course.description}</p>
              )}

              <div className="grid grid-cols-2 gap-4 p-5 bg-[#F5F7FA] rounded-xl mb-6">
                {[
                  { icon: <Clock size={18} className="text-blue-600" />, label: 'Duration', value: course.duration ?? 'Self-Paced', bg: 'bg-blue-50' },
                  { icon: <BookOpen size={18} className="text-green-600" />, label: 'Modules', value: `${course.modulesCount ?? '—'} Modules`, bg: 'bg-green-50' },
                  { icon: <Award size={18} className="text-purple-600" />, label: 'Level', value: course.level ?? 'Beginner', bg: 'bg-purple-50' },
                  { icon: <Users size={18} className="text-orange-600" />, label: 'Students', value: '50K+', bg: 'bg-orange-50' },
                ].map((item) => (
                  <div key={item.label} className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl ${item.bg} flex items-center justify-center`}>
                      {item.icon}
                    </div>
                    <div>
                      <p className="text-xs text-gray-400">{item.label}</p>
                      <p className="text-sm font-semibold text-[#071A30]">{item.value}</p>
                    </div>
                  </div>
                ))}
              </div>

              {course.whatYouWillLearn && course.whatYouWillLearn.length > 0 && (
                <div>
                  <h3 className="text-base font-bold text-[#071A30] mb-3">What You&apos;ll Learn</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {course.whatYouWillLearn.slice(0, 6).map((item, i) => (
                      <div key={i} className="flex items-start gap-2">
                        <CheckCircle2 size={16} className="text-green-500 shrink-0 mt-0.5" />
                        <span className="text-sm text-gray-600">{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
              <h3 className="text-base font-bold text-[#071A30] mb-4">Why LogicEMB?</h3>
              <div className="grid grid-cols-3 gap-4">
                {[
                  { icon: <Shield size={18} className="text-green-500" />, title: 'Secure', desc: 'SSL encrypted' },
                  { icon: <Award size={18} className="text-blue-500" />, title: 'Certificate', desc: 'On completion' },
                  { icon: <Users size={18} className="text-purple-500" />, title: 'Community', desc: '50K+ learners' },
                ].map((b) => (
                  <div key={b.title} className="flex items-start gap-2">
                    {b.icon}
                    <div>
                      <p className="text-xs font-semibold text-[#071A30]">{b.title}</p>
                      <p className="text-xs text-gray-400">{b.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right */}
          <div className="lg:col-span-1">
            <div className="sticky top-20 space-y-4">
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <div className="mb-5">
                  {isFree ? (
                    <span className="text-4xl font-bold text-green-600">Free</span>
                  ) : (
                    <span className="text-4xl font-bold text-[#071A30]">
                      ₹{course.price.toLocaleString('en-IN')}
                    </span>
                  )}
                  <p className="text-xs text-gray-400 mt-1">One-time · Lifetime access</p>
                </div>

                {enrolled ? (
                  <div className="w-full py-3.5 bg-green-50 border border-green-200 rounded-xl flex items-center justify-center gap-2 text-green-700 font-semibold text-sm">
                    <CheckCircle2 size={18} /> Enrolled! Redirecting...
                  </div>
                ) : (
                  <button
                    onClick={handleEnroll}
                    disabled={enrolling}
                    className="w-full py-3.5 bg-gradient-to-r from-[#F4511E] via-[#E65100] to-[#BF360C] text-white font-bold rounded-xl shadow-md hover:shadow-lg hover:brightness-105 transition-all disabled:opacity-60 flex items-center justify-center gap-2"
                  >
                    {enrolling ? (
                      <>
                        <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        Processing...
                      </>
                    ) : isFree ? (
                      <><CheckCircle2 size={18} /> Enroll Free Now</>
                    ) : (
                      <><CreditCard size={18} /> Enroll Now</>
                    )}
                  </button>
                )}

                <p className="text-xs text-center text-gray-400 mt-3">30-day money-back guarantee</p>

                <div className="mt-5 pt-5 border-t border-gray-100 space-y-2">
                  {['Lifetime access', 'Certificate of completion', 'Community support', 'Mobile & desktop access'].map((item) => (
                    <div key={item} className="flex items-center gap-2 text-xs text-gray-600">
                      <CheckCircle2 size={14} className="text-green-500 shrink-0" />
                      {item}
                    </div>
                  ))}
                </div>

                <div className="mt-5 pt-4 border-t border-gray-100 flex items-center justify-center gap-1.5 text-xs text-gray-400">
                  <Lock size={12} /> Secure checkout · SSL encrypted
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}
