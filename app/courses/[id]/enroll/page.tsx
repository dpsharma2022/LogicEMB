'use client'

import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'
import { 
  CheckCircle2, 
  Clock, 
  BookOpen, 
  Users, 
  Lock,
  ArrowLeft,
  CreditCard,
  Shield,
  Award
} from 'lucide-react'
import { ALL_COURSES } from '@/lib/courses-data'

export default function EnrollPage() {
  const router = useRouter()
  const params = useParams()
  const [course, setCourse] = useState<any>(null)
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [loading, setLoading] = useState(true)
  const [enrolling, setEnrolling] = useState(false)

  useEffect(() => {
    // Check if user is logged in
    if (typeof window !== 'undefined') {
      const loggedIn = localStorage.getItem('user_logged_in') === 'true'
      setIsLoggedIn(loggedIn)
      
      // If not logged in, redirect to login with return URL
      if (!loggedIn) {
        router.push(`/login?redirect=/courses/${params.id}/enroll`)
        return
      }

      // Find course
      const foundCourse = ALL_COURSES.find(c => c.id === params.id)
      if (!foundCourse) {
        router.push('/courses')
        return
      }
      setCourse(foundCourse)
      setLoading(false)
    }
  }, [params.id, router])

  const handleEnroll = async () => {
    if (!isLoggedIn) {
      router.push(`/login?redirect=/courses/${params.id}/enroll`)
      return
    }

    setEnrolling(true)

    // Simulate enrollment process
    await new Promise(resolve => setTimeout(resolve, 1500))

    // Store enrollment in localStorage
    if (typeof window !== 'undefined') {
      const enrolledCourses = JSON.parse(localStorage.getItem('enrolled_courses') || '[]')
      if (!enrolledCourses.includes(params.id)) {
        enrolledCourses.push(params.id)
        localStorage.setItem('enrolled_courses', JSON.stringify(enrolledCourses))
      }
    }

    // Redirect to course page
    router.push(`/courses/${params.id}?enrolled=true`)
  }

  if (loading || !course) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#E65100]"></div>
      </div>
    )
  }

  const isFree = course.badge === 'FREE COURSE' || course.badge.includes('Free')

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-[1200px] mx-auto px-6 py-4">
          <Link href={`/courses/${course.id}`} className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-[#E65100] transition-colors">
            <ArrowLeft size={16} />
            Back to Course
          </Link>
        </div>
      </div>

      <div className="max-w-[1200px] mx-auto px-6 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Course Summary */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-xl border border-gray-200 p-8">
              <h1 className="text-3xl font-bold text-[#071A30] mb-4">
                Enroll in Course
              </h1>
              
              <div className="mb-8">
                <h2 className="text-xl font-semibold text-[#071A30] mb-2">
                  {course.title}
                </h2>
                <p className="text-gray-600 leading-relaxed">
                  {course.description}
                </p>
              </div>

              {/* Course Details */}
              <div className="grid grid-cols-2 gap-4 mb-8 p-6 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                    <Clock size={20} className="text-blue-600" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Duration</p>
                    <p className="font-semibold text-[#071A30]">{course.duration}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
                    <BookOpen size={20} className="text-green-600" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Modules</p>
                    <p className="font-semibold text-[#071A30]">{course.modulesCount} Modules</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
                    <Award size={20} className="text-purple-600" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Level</p>
                    <p className="font-semibold text-[#071A30]">{course.level}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-orange-100 flex items-center justify-center">
                    <Users size={20} className="text-orange-600" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Students</p>
                    <p className="font-semibold text-[#071A30]">{course.enrolled}</p>
                  </div>
                </div>
              </div>

              {/* What You'll Learn */}
              {course.whatYouWillLearn && course.whatYouWillLearn.length > 0 && (
                <div className="mb-8">
                  <h3 className="text-lg font-bold text-[#071A30] mb-4">
                    What You&apos;ll Learn
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {course.whatYouWillLearn.slice(0, 6).map((item: string, index: number) => (
                      <div key={index} className="flex items-start gap-2">
                        <CheckCircle2 size={18} className="text-green-500 shrink-0 mt-0.5" />
                        <span className="text-sm text-gray-700">{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Prerequisites */}
              {course.prerequisites && course.prerequisites.length > 0 && (
                <div>
                  <h3 className="text-lg font-bold text-[#071A30] mb-4">
                    Prerequisites
                  </h3>
                  <ul className="space-y-2">
                    {course.prerequisites.map((prereq: string, index: number) => (
                      <li key={index} className="flex items-start gap-2 text-sm text-gray-600">
                        <span className="text-[#E65100] mt-1">•</span>
                        <span>{prereq}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Security & Trust Badges */}
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h3 className="text-lg font-bold text-[#071A30] mb-4">
                Why Enroll with LogicEMB?
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="flex items-start gap-3">
                  <Shield size={20} className="text-green-500 shrink-0 mt-1" />
                  <div>
                    <p className="font-semibold text-sm text-[#071A30]">Secure Learning</p>
                    <p className="text-xs text-gray-500 mt-1">Your data is safe with us</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Award size={20} className="text-blue-500 shrink-0 mt-1" />
                  <div>
                    <p className="font-semibold text-sm text-[#071A30]">Certificate</p>
                    <p className="text-xs text-gray-500 mt-1">Earn upon completion</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Users size={20} className="text-purple-500 shrink-0 mt-1" />
                  <div>
                    <p className="font-semibold text-sm text-[#071A30]">Community</p>
                    <p className="text-xs text-gray-500 mt-1">Join 50K+ learners</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - Enrollment Card */}
          <div className="lg:col-span-1">
            <div className="sticky top-20">
              <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-lg">
                {/* Course Banner Preview */}
                <div 
                  className="rounded-lg h-32 mb-6 flex items-center justify-center"
                  style={{ background: course.bannerGradient }}
                >
                  <h3 className="text-2xl font-black text-white drop-shadow-lg">
                    {course.bannerTitle}
                  </h3>
                </div>

                {/* Price */}
                <div className="mb-6">
                  <div className="flex items-baseline gap-2">
                    {isFree ? (
                      <>
                        <span className="text-4xl font-bold text-green-600">Free</span>
                        <span className="text-gray-500 line-through text-lg">$199</span>
                      </>
                    ) : (
                      <>
                        <span className="text-4xl font-bold text-[#071A30]">$99</span>
                        <span className="text-gray-500 line-through text-lg">$299</span>
                      </>
                    )}
                  </div>
                  <p className="text-sm text-gray-500 mt-1">One-time payment • Lifetime access</p>
                </div>

                {/* Enroll Button */}
                <button
                  onClick={handleEnroll}
                  disabled={enrolling}
                  className="w-full bg-[#E65100] text-white py-4 rounded-lg font-bold text-lg hover:bg-[#BF360C] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {enrolling ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                      Processing...
                    </>
                  ) : (
                    <>
                      {isFree ? (
                        <>
                          <CheckCircle2 size={20} />
                          Enroll Now - Free
                        </>
                      ) : (
                        <>
                          <CreditCard size={20} />
                          Enroll Now
                        </>
                      )}
                    </>
                  )}
                </button>

                <p className="text-xs text-center text-gray-500 mt-3">
                  30-day money-back guarantee
                </p>

                {/* What's Included */}
                <div className="mt-6 pt-6 border-t border-gray-200">
                  <h4 className="font-semibold text-[#071A30] mb-3">This course includes:</h4>
                  <ul className="space-y-2">
                    <li className="flex items-center gap-2 text-sm text-gray-600">
                      <CheckCircle2 size={16} className="text-green-500" />
                      Lifetime access
                    </li>
                    <li className="flex items-center gap-2 text-sm text-gray-600">
                      <CheckCircle2 size={16} className="text-green-500" />
                      {course.modulesCount}+ comprehensive modules
                    </li>
                    <li className="flex items-center gap-2 text-sm text-gray-600">
                      <CheckCircle2 size={16} className="text-green-500" />
                      Downloadable resources
                    </li>
                    <li className="flex items-center gap-2 text-sm text-gray-600">
                      <CheckCircle2 size={16} className="text-green-500" />
                      Certificate of completion
                    </li>
                    <li className="flex items-center gap-2 text-sm text-gray-600">
                      <CheckCircle2 size={16} className="text-green-500" />
                      Mobile & desktop access
                    </li>
                    <li className="flex items-center gap-2 text-sm text-gray-600">
                      <CheckCircle2 size={16} className="text-green-500" />
                      Community support
                    </li>
                  </ul>
                </div>

                {/* Secure Badge */}
                <div className="mt-6 pt-6 border-t border-gray-200">
                  <div className="flex items-center justify-center gap-2 text-xs text-gray-500">
                    <Lock size={14} />
                    <span>Secure checkout • SSL encrypted</span>
                  </div>
                </div>
              </div>

              {/* Money Back Guarantee */}
              <div className="mt-4 bg-green-50 border border-green-200 rounded-lg p-4 text-center">
                <p className="text-sm font-semibold text-green-800">
                  30-Day Money-Back Guarantee
                </p>
                <p className="text-xs text-green-600 mt-1">
                  Not satisfied? Get a full refund, no questions asked
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
