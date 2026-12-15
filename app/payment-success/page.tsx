'use client'

import { useEffect, useState, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { CheckCircle, BookOpen, ArrowRight, Download, Share2 } from 'lucide-react'

function PaymentSuccessContent() {
  const searchParams = useSearchParams()
  const courseName = searchParams.get('course') || 'Your Course'
  const courseId = searchParams.get('id') || ''
  const [orderId] = useState(() => `LE${Date.now().toString().slice(-8)}`)
  const [show, setShow] = useState(false)

  useEffect(() => {
    const t = setTimeout(() => setShow(true), 100)
    return () => clearTimeout(t)
  }, [])

  return (
    <div className="min-h-screen bg-[#F5F7FA] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg">

        {/* Confetti dots */}
        <div className="relative mb-8 flex justify-center">
          {['#F4511E','#E65100','#071A30','#22c55e','#3b82f6','#f59e0b'].map((c, i) => (
            <div key={i}
              className={`absolute w-3 h-3 rounded-full transition-all duration-700 ${show ? 'opacity-100' : 'opacity-0'}`}
              style={{
                backgroundColor: c,
                transform: show ? `translate(${(i - 2.5) * 48}px, -${24 + (i % 2) * 16}px) rotate(${i * 30}deg)` : 'translate(0,0)',
                transitionDelay: `${i * 80}ms`
              }}
            />
          ))}
          <div className={`w-24 h-24 rounded-full bg-green-100 flex items-center justify-center transition-all duration-500 ${show ? 'scale-100 opacity-100' : 'scale-50 opacity-0'}`}>
            <CheckCircle className="text-green-500" size={52} strokeWidth={1.5} />
          </div>
        </div>

        {/* Card */}
        <div className={`bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden transition-all duration-500 ${show ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'}`}>
          <div className="h-1.5 bg-gradient-to-r from-[#F4511E] via-[#E65100] to-[#BF360C]" />
          <div className="p-8 text-center">
            <h1 className="text-2xl font-bold text-[#071A30] mb-2">Payment Successful! 🎉</h1>
            <p className="text-gray-500 text-sm mb-6">You now have lifetime access to the course.</p>

            {/* Course info */}
            <div className="bg-orange-50 border border-orange-100 rounded-xl p-4 mb-6 text-left">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-white flex items-center justify-center shrink-0 shadow-sm">
                  <BookOpen size={18} className="text-[#E65100]" />
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-medium">Enrolled in</p>
                  <p className="text-sm font-bold text-[#071A30]">{courseName}</p>
                </div>
              </div>
            </div>

            {/* Order details */}
            <div className="grid grid-cols-2 gap-3 mb-8">
              {[
                { label: 'Order ID', value: orderId },
                { label: 'Status', value: 'Confirmed ✓' },
                { label: 'Access', value: 'Lifetime' },
                { label: 'Support', value: 'Community' },
              ].map((item) => (
                <div key={item.label} className="bg-gray-50 rounded-xl p-3 text-left">
                  <p className="text-xs text-gray-400 mb-0.5">{item.label}</p>
                  <p className="text-sm font-semibold text-[#071A30]">{item.value}</p>
                </div>
              ))}
            </div>

            {/* Actions */}
            <div className="flex flex-col gap-3">
              <Link href="/my-courses"
                className="flex items-center justify-center gap-2 py-3.5 bg-gradient-to-r from-[#F4511E] via-[#E65100] to-[#BF360C] text-white font-bold rounded-xl shadow-md hover:shadow-lg hover:brightness-105 transition-all">
                Start Learning <ArrowRight size={16} />
              </Link>
              <div className="grid grid-cols-2 gap-3">
                {courseId && (
                  <Link href={`/certificate/${courseId}`}
                    className="flex items-center justify-center gap-2 py-2.5 border border-gray-200 text-gray-700 text-sm font-semibold rounded-xl hover:bg-gray-50 transition-all">
                    <Download size={14} /> Certificate
                  </Link>
                )}
                <Link href="/order-history"
                  className="flex items-center justify-center gap-2 py-2.5 border border-gray-200 text-gray-700 text-sm font-semibold rounded-xl hover:bg-gray-50 transition-all">
                  <Share2 size={14} /> Order History
                </Link>
              </div>
            </div>
          </div>

          {/* Bottom note */}
          <div className="px-8 py-4 bg-gray-50 border-t border-gray-100 text-center">
            <p className="text-xs text-gray-400">
              A confirmation email has been sent to your registered email address.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F5F7FA] flex items-center justify-center"><div className="w-8 h-8 border-4 border-[#E65100] border-t-transparent rounded-full animate-spin" /></div>}>
      <PaymentSuccessContent />
    </Suspense>
  )
}
