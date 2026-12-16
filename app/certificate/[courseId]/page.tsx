'use client'

import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { Download, Printer, Share2, Award, CheckCircle } from 'lucide-react'
import { useAuth } from '@/lib/contexts/auth-context'
import { apiRequest } from '@/lib/api-client'

interface CourseDetail {
  id: number
  title: string
}

export default function CertificatePage() {
  const { user, token, isLoading } = useAuth()
  const router = useRouter()
  const params = useParams()
  const courseId = params.courseId as string

  const [course, setCourse] = useState<CourseDetail | null>(null)
  const [certId] = useState(() => `LEMB-${Date.now().toString(36).toUpperCase().slice(-8)}`)
  const completionDate = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })

  useEffect(() => {
    if (!isLoading && (!user || !token)) router.push(`/login?redirect=/certificate/${courseId}`)
  }, [isLoading, user, token, router, courseId])

  useEffect(() => {
    if (!courseId) return
    apiRequest<CourseDetail>(`/courses/${courseId}`)
      .then((res) => setCourse(res))
      .catch(() => setCourse({ id: Number(courseId), title: 'Course Completion' }))
  }, [courseId])

  if (isLoading || !user || !token) return (
    <div className="min-h-screen bg-[#F5F7FA] flex items-center justify-center">
      <div className="w-8 h-8 border-4 border-[#E65100] border-t-transparent rounded-full animate-spin" />
    </div>
  )

  return (
    <div className="min-h-screen bg-[#F5F7FA] py-10 px-4">
      <div className="max-w-4xl mx-auto space-y-6">

        {/* Action buttons */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-[#071A30]">Certificate of Completion</h1>
            <p className="text-sm text-gray-500 mt-1">Share your achievement with the world</p>
          </div>
          <div className="flex gap-3">
            <button onClick={() => window.print()}
              className="flex items-center gap-2 px-4 py-2.5 border border-gray-200 text-gray-700 text-sm font-semibold rounded-xl hover:bg-gray-50 transition-all">
              <Printer size={15} /> Print
            </button>
            <button
              className="flex items-center gap-2 px-4 py-2.5 border border-gray-200 text-gray-700 text-sm font-semibold rounded-xl hover:bg-gray-50 transition-all">
              <Share2 size={15} /> Share
            </button>
            <button
              className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-[#F4511E] to-[#BF360C] text-white text-sm font-semibold rounded-xl hover:brightness-105 transition-all">
              <Download size={15} /> Download PDF
            </button>
          </div>
        </div>

        {/* Certificate */}
        <div id="certificate"
          className="bg-white rounded-2xl shadow-lg border-2 border-gray-100 overflow-hidden print:shadow-none print:border-none">
          {/* Top border accent */}
          <div className="h-2 bg-gradient-to-r from-[#F4511E] via-[#E65100] to-[#BF360C]" />

          <div className="px-12 py-14 text-center relative">
            {/* Corner decorations */}
            <div className="absolute top-6 left-6 w-16 h-16 border-t-4 border-l-4 border-[#E65100] rounded-tl-lg opacity-30" />
            <div className="absolute top-6 right-6 w-16 h-16 border-t-4 border-r-4 border-[#E65100] rounded-tr-lg opacity-30" />
            <div className="absolute bottom-6 left-6 w-16 h-16 border-b-4 border-l-4 border-[#E65100] rounded-bl-lg opacity-30" />
            <div className="absolute bottom-6 right-6 w-16 h-16 border-b-4 border-r-4 border-[#E65100] rounded-br-lg opacity-30" />

            {/* Logo */}
            <div className="flex justify-center mb-6">
              <Image src="/only logo.png" alt="LogicEMB" width={72} height={72} className="rounded-xl" />
            </div>

            {/* Header */}
            <p className="text-xs font-semibold tracking-[0.3em] text-[#E65100] uppercase mb-2">LogicEMB</p>
            <h2 className="text-3xl md:text-4xl font-bold text-[#071A30] mb-2" style={{ fontFamily: 'Georgia, serif' }}>
              Certificate of Completion
            </h2>
            <div className="w-24 h-0.5 bg-gradient-to-r from-[#F4511E] to-[#BF360C] mx-auto mb-8" />

            {/* Body */}
            <p className="text-gray-500 text-sm mb-4">This is to certify that</p>
            <h3 className="text-3xl font-bold text-[#071A30] mb-4" style={{ fontFamily: 'Georgia, serif' }}>
              {user.full_name}
            </h3>
            <p className="text-gray-500 text-sm mb-3">has successfully completed the course</p>
            <div className="inline-block bg-orange-50 border border-orange-100 rounded-xl px-6 py-3 mb-6">
              <h4 className="text-xl font-bold text-[#E65100]">{course?.title || 'Course Completion'}</h4>
            </div>
            <p className="text-gray-500 text-sm mb-10">
              demonstrating knowledge and skills in Electronics & Programming
            </p>

            {/* Footer info */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-6 pt-8 border-t border-gray-100">
              <div className="text-center">
                <div className="w-24 h-0.5 bg-gray-300 mb-2 mx-auto" />
                <p className="text-xs text-gray-500">LogicEMB</p>
                <p className="text-xs font-semibold text-[#071A30]">Director of Education</p>
              </div>

              <div className="flex flex-col items-center">
                <div className="w-16 h-16 rounded-full bg-orange-50 border-2 border-orange-100 flex items-center justify-center mb-2">
                  <Award size={28} className="text-[#E65100]" />
                </div>
                <div className="flex items-center gap-1 text-xs text-green-600 font-semibold">
                  <CheckCircle size={12} /> Verified
                </div>
              </div>

              <div className="text-center">
                <div className="w-24 h-0.5 bg-gray-300 mb-2 mx-auto" />
                <p className="text-xs text-gray-500">Date of Completion</p>
                <p className="text-xs font-semibold text-[#071A30]">{completionDate}</p>
              </div>
            </div>

            {/* Certificate ID */}
            <p className="mt-6 text-xs text-gray-300">Certificate ID: {certId}</p>
          </div>

          <div className="h-2 bg-gradient-to-r from-[#BF360C] via-[#E65100] to-[#F4511E]" />
        </div>

        {/* Verify note */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex items-start gap-4">
          <CheckCircle size={20} className="text-green-500 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-[#071A30]">Certificate Verification</p>
            <p className="text-xs text-gray-500 mt-1">
              This certificate can be verified using certificate ID <span className="font-mono font-semibold text-[#071A30]">{certId}</span> at <Link href="/verify" className="text-[#E65100] hover:underline">logicemb.com/verify</Link>
            </p>
          </div>
        </div>

      </div>
    </div>
  )
}
