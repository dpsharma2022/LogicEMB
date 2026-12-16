'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'
import { Shield, Lock, CheckCircle, CreditCard, ChevronRight, BookOpen, Clock, Users, Star } from 'lucide-react'
import { useAuth } from '@/lib/contexts/auth-context'
import { apiRequest } from '@/lib/api-client'

interface CourseDetail {
  id: number
  title: string
  description: string | null
  price: number
  thumbnail_url: string | null
}

export default function CheckoutPage() {
  const { user, token, isLoading } = useAuth()
  const router = useRouter()
  const params = useParams()
  const courseId = params.courseId as string

  const [course, setCourse] = useState<CourseDetail | null>(null)
  const [courseLoading, setCourseLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [form, setForm] = useState({ name: '', card: '', expiry: '', cvv: '' })
  const [errors, setErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    if (!isLoading && (!user || !token)) router.push(`/login?redirect=/checkout/${courseId}`)
  }, [isLoading, user, token, router, courseId])

  useEffect(() => {
    if (!courseId) return
    apiRequest<CourseDetail>(`/courses/${courseId}`)
      .then((res) => setCourse(res))
      .catch(() => setCourse({ id: Number(courseId), title: 'Course', description: null, price: 999, thumbnail_url: null }))
      .finally(() => setCourseLoading(false))
  }, [courseId])

  const formatCard = (val: string) => val.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim()
  const formatExpiry = (val: string) => { const v = val.replace(/\D/g, '').slice(0, 4); return v.length >= 3 ? `${v.slice(0, 2)}/${v.slice(2)}` : v }

  const validate = () => {
    const e: Record<string, string> = {}
    if (!form.name.trim()) e.name = 'Name is required'
    if (form.card.replace(/\s/g, '').length < 16) e.card = 'Enter a valid 16-digit card number'
    if (form.expiry.length < 5) e.expiry = 'Enter expiry as MM/YY'
    if (form.cvv.length < 3) e.cvv = 'Enter 3-digit CVV'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return
    setSubmitting(true)
    // Simulate payment processing
    await new Promise((r) => setTimeout(r, 2000))
    router.push(`/payment-success?course=${encodeURIComponent(course?.title || '')}&id=${courseId}`)
  }

  if (isLoading || courseLoading) return (
    <div className="min-h-screen bg-[#F5F7FA] flex items-center justify-center">
      <div className="w-8 h-8 border-4 border-[#E65100] border-t-transparent rounded-full animate-spin" />
    </div>
  )

  if (!user || !token) return null

  const price = course?.price ?? 999
  const gst = Math.round(price * 0.18)
  const total = price + gst

  return (
    <div className="min-h-screen bg-[#F5F7FA] py-10 px-4">
      <div className="max-w-5xl mx-auto">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-sm text-gray-400 mb-8">
          <Link href="/courses" className="hover:text-[#E65100]">Courses</Link>
          <ChevronRight size={14} />
          <Link href={`/courses/${courseId}`} className="hover:text-[#E65100] truncate max-w-[200px]">{course?.title}</Link>
          <ChevronRight size={14} />
          <span className="text-gray-600 font-medium">Checkout</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          {/* Left — Payment Form */}
          <div className="lg:col-span-3 space-y-6">
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="h-1 bg-gradient-to-r from-[#F4511E] to-[#BF360C]" />
              <div className="p-6">
                <div className="flex items-center gap-2 mb-6">
                  <Lock size={16} className="text-[#E65100]" />
                  <h2 className="text-lg font-bold text-[#071A30]">Secure Payment</h2>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                  {/* Cardholder Name */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">Cardholder Name</label>
                    <input type="text" value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      className={`w-full px-4 py-3 border rounded-xl text-sm focus:outline-none focus:ring-4 focus:ring-orange-50 focus:border-[#E65100] transition-all ${errors.name ? 'border-red-300' : 'border-gray-200'}`}
                      placeholder="Dinesh Sharma" />
                    {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
                  </div>

                  {/* Card Number */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">Card Number</label>
                    <div className="relative">
                      <CreditCard className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                      <input type="text" value={form.card}
                        onChange={(e) => setForm({ ...form, card: formatCard(e.target.value) })}
                        className={`w-full pl-10 pr-4 py-3 border rounded-xl text-sm font-mono focus:outline-none focus:ring-4 focus:ring-orange-50 focus:border-[#E65100] transition-all ${errors.card ? 'border-red-300' : 'border-gray-200'}`}
                        placeholder="1234 5678 9012 3456" maxLength={19} />
                    </div>
                    {errors.card && <p className="text-xs text-red-500 mt-1">{errors.card}</p>}
                  </div>

                  {/* Expiry + CVV */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1.5">Expiry Date</label>
                      <input type="text" value={form.expiry}
                        onChange={(e) => setForm({ ...form, expiry: formatExpiry(e.target.value) })}
                        className={`w-full px-4 py-3 border rounded-xl text-sm font-mono focus:outline-none focus:ring-4 focus:ring-orange-50 focus:border-[#E65100] transition-all ${errors.expiry ? 'border-red-300' : 'border-gray-200'}`}
                        placeholder="MM/YY" maxLength={5} />
                      {errors.expiry && <p className="text-xs text-red-500 mt-1">{errors.expiry}</p>}
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1.5">CVV</label>
                      <input type="password" value={form.cvv}
                        onChange={(e) => setForm({ ...form, cvv: e.target.value.replace(/\D/g, '').slice(0, 3) })}
                        className={`w-full px-4 py-3 border rounded-xl text-sm font-mono focus:outline-none focus:ring-4 focus:ring-orange-50 focus:border-[#E65100] transition-all ${errors.cvv ? 'border-red-300' : 'border-gray-200'}`}
                        placeholder="•••" maxLength={3} />
                      {errors.cvv && <p className="text-xs text-red-500 mt-1">{errors.cvv}</p>}
                    </div>
                  </div>

                  <button type="submit" disabled={submitting}
                    className="w-full py-3.5 bg-gradient-to-r from-[#F4511E] via-[#E65100] to-[#BF360C] text-white font-bold rounded-xl shadow-md hover:shadow-lg hover:brightness-105 transition-all disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-base">
                    {submitting ? (
                      <><svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" /></svg> Processing...</>
                    ) : (
                      <><Lock size={16} /> Pay ₹{total.toLocaleString('en-IN')}</>
                    )}
                  </button>
                </form>
              </div>
            </div>

            {/* Trust badges */}
            <div className="flex flex-wrap items-center justify-center gap-6 py-4">
              {[
                { icon: <Shield size={16} />, text: '256-bit SSL Encryption' },
                { icon: <Lock size={16} />, text: 'Secure Checkout' },
                { icon: <CheckCircle size={16} />, text: '30-day Money Back' },
              ].map((b) => (
                <div key={b.text} className="flex items-center gap-2 text-xs text-gray-500">
                  <span className="text-green-500">{b.icon}</span>
                  {b.text}
                </div>
              ))}
            </div>
          </div>

          {/* Right — Order Summary */}
          <div className="lg:col-span-2 space-y-4">
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
              <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-4">Order Summary</h3>

              {/* Course card */}
              <div className="flex gap-3 pb-4 border-b border-gray-100 mb-4">
                <div className="w-16 h-14 rounded-xl bg-orange-50 flex items-center justify-center shrink-0">
                  <BookOpen size={22} className="text-[#E65100]" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#071A30] leading-snug">{course?.title}</p>
                  <p className="text-xs text-gray-400 mt-1">Lifetime access</p>
                </div>
              </div>

              {/* What's included */}
              <div className="space-y-2 pb-4 border-b border-gray-100 mb-4">
                {[
                  { icon: <BookOpen size={13} />, text: 'Full course content' },
                  { icon: <Clock size={13} />, text: 'Lifetime access' },
                  { icon: <Users size={13} />, text: 'Community support' },
                  { icon: <Star size={13} />, text: 'Certificate of completion' },
                ].map((item) => (
                  <div key={item.text} className="flex items-center gap-2 text-xs text-gray-600">
                    <span className="text-[#E65100]">{item.icon}</span>
                    {item.text}
                  </div>
                ))}
              </div>

              {/* Price breakdown */}
              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-gray-600">
                  <span>Course Price</span>
                  <span>₹{price.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>GST (18%)</span>
                  <span>₹{gst.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between font-bold text-[#071A30] text-base pt-2 border-t border-gray-100">
                  <span>Total</span>
                  <span>₹{total.toLocaleString('en-IN')}</span>
                </div>
              </div>
            </div>

            <div className="bg-green-50 border border-green-100 rounded-2xl p-4 flex items-start gap-3">
              <CheckCircle size={16} className="text-green-500 shrink-0 mt-0.5" />
              <p className="text-xs text-green-700 leading-relaxed">
                <span className="font-semibold">30-Day Money-Back Guarantee.</span> Not satisfied? Get a full refund within 30 days, no questions asked.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
