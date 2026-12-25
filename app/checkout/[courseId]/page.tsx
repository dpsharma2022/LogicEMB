'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, CreditCard, ShieldAlert } from 'lucide-react'
import { useAuth } from '@/lib/contexts/auth-context'
import { apiRequest } from '@/lib/api-client'

interface CourseDetail {
  id: number
  title: string
  description: string | null
  price: number
}

export default function CheckoutPage() {
  const { user, token, isLoading } = useAuth()
  const router = useRouter()
  const params = useParams()
  const courseId = params.courseId as string
  const [course, setCourse] = useState<CourseDetail | null>(null)
  const [courseLoading, setCourseLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!isLoading && (!user || !token)) router.replace(`/login?redirect=/checkout/${courseId}`)
  }, [isLoading, user, token, router, courseId])

  useEffect(() => {
    if (!courseId || !/^\d+$/.test(courseId)) {
      setError('Course not found.')
      setCourseLoading(false)
      return
    }
    apiRequest<CourseDetail>(`/courses/${courseId}`)
      .then((record) => setCourse(record))
      .catch(() => setError('This course could not be loaded. Please return to the course catalogue.'))
      .finally(() => setCourseLoading(false))
  }, [courseId])

  if (isLoading || courseLoading) return (
    <div className="min-h-screen flex items-center justify-center"><div className="h-9 w-9 animate-spin rounded-full border-4 border-[#E65100] border-t-transparent" /></div>
  )
  if (!user || !token) return null
  if (error || !course) return (
    <main className="min-h-screen flex items-center justify-center px-6">
      <div className="max-w-md text-center"><p className="text-gray-700">{error || 'Course not found.'}</p><Link href="/courses" className="mt-4 inline-block text-[#E65100]">Back to courses</Link></div>
    </main>
  )

  return (
    <main className="min-h-screen bg-[#F5F7FA] px-6 py-14">
      <div className="mx-auto max-w-xl rounded-2xl border border-gray-200 bg-white p-8 shadow-sm">
        <Link href={`/courses/${course.id}`} className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-[#E65100]"><ArrowLeft size={16} /> Back to course</Link>
        <div className="mt-8 flex h-12 w-12 items-center justify-center rounded-xl bg-orange-50 text-[#E65100]"><CreditCard size={24} /></div>
        <h1 className="mt-5 text-2xl font-bold text-[#071A30]">{course.title}</h1>
        <p className="mt-2 text-gray-600">Course fee: <strong>Rs. {Number(course.price).toLocaleString('en-IN')}</strong></p>
        <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900">
          <div className="mb-1 flex items-center gap-2 font-semibold"><ShieldAlert size={17} /> Online payments are unavailable</div>
          The payment gateway is not configured yet. No payment has been collected. Contact LogicEMB for purchase help.
        </div>
        <Link href="/contact" className="mt-6 inline-flex rounded-lg bg-[#E65100] px-5 py-3 font-semibold text-white hover:bg-[#BF360C]">Contact support</Link>
      </div>
    </main>
  )
}
