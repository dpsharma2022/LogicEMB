'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { BookOpen, Clock, Download, ArrowRight, ShoppingBag, Calendar, IndianRupee } from 'lucide-react'
import { useAuth } from '@/lib/contexts/auth-context'

interface Order {
  id: string
  courseId: number
  courseTitle: string
  thumbnail: string | null
  amount: number
  gst: number
  purchasedAt: string
  status: 'completed' | 'pending' | 'refunded'
}

// Mock data — replace with real API when payment is integrated
const MOCK_ORDERS: Order[] = []

const STATUS_STYLES = {
  completed: 'bg-green-50 text-green-700 border-green-100',
  pending: 'bg-yellow-50 text-yellow-700 border-yellow-100',
  refunded: 'bg-red-50 text-red-600 border-red-100',
}

export default function OrderHistoryPage() {
  const { user, token, isLoading } = useAuth()
  const router = useRouter()
  const [orders] = useState<Order[]>(MOCK_ORDERS)

  useEffect(() => {
    if (!isLoading && (!user || !token)) router.push('/login?redirect=/order-history')
  }, [isLoading, user, token, router])

  if (isLoading) return (
    <div className="min-h-screen bg-[#F5F7FA] flex items-center justify-center">
      <div className="w-8 h-8 border-4 border-[#E65100] border-t-transparent rounded-full animate-spin" />
    </div>
  )

  if (!user || !token) return null

  return (
    <div className="min-h-screen bg-[#F5F7FA] py-10 px-4">
      <div className="max-w-4xl mx-auto space-y-6">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-[#071A30]">Order History</h1>
            <p className="text-sm text-gray-500 mt-1">{orders.length} order{orders.length !== 1 ? 's' : ''} placed</p>
          </div>
          <Link href="/courses"
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-[#F4511E] to-[#BF360C] text-white text-sm font-semibold rounded-xl shadow-sm hover:brightness-105 transition-all shrink-0">
            Browse Courses <ArrowRight size={15} />
          </Link>
        </div>

        {/* Empty state */}
        {orders.length === 0 && (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm px-8 py-16 text-center">
            <div className="w-20 h-20 rounded-2xl bg-orange-50 border border-orange-100 flex items-center justify-center mx-auto mb-6">
              <ShoppingBag size={36} className="text-[#E65100]" />
            </div>
            <h2 className="text-xl font-bold text-[#071A30] mb-2">No orders yet</h2>
            <p className="text-gray-500 text-sm max-w-sm mx-auto mb-8">
              You haven&apos;t purchased any courses yet. Explore our library and start your learning journey.
            </p>
            <Link href="/courses"
              className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-[#F4511E] to-[#BF360C] text-white font-semibold rounded-xl shadow-sm hover:brightness-105 transition-all">
              <BookOpen size={16} /> Explore Courses
            </Link>
          </div>
        )}

        {/* Orders list */}
        {orders.length > 0 && (
          <div className="space-y-4">
            {orders.map((order) => (
              <div key={order.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <div className="flex flex-col sm:flex-row gap-5">
                  {/* Thumbnail */}
                  <div className="w-20 h-16 rounded-xl bg-orange-50 flex items-center justify-center shrink-0">
                    <BookOpen size={24} className="text-[#E65100]" />
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-start justify-between gap-2 mb-2">
                      <h3 className="text-sm font-bold text-[#071A30]">{order.courseTitle}</h3>
                      <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border capitalize ${STATUS_STYLES[order.status]}`}>
                        {order.status}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-4 text-xs text-gray-500 mb-4">
                      <span className="flex items-center gap-1.5">
                        <Calendar size={12} />
                        {new Date(order.purchasedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <IndianRupee size={12} />
                        ₹{(order.amount + order.gst).toLocaleString('en-IN')} paid
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Clock size={12} />
                        Order #{order.id}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-3">
                      <Link href={`/courses/${order.courseId}`}
                        className="inline-flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-[#F4511E] to-[#BF360C] text-white text-xs font-semibold rounded-lg hover:brightness-105 transition-all">
                        View Course <ArrowRight size={12} />
                      </Link>
                      <Link href={`/certificate/${order.courseId}`}
                        className="inline-flex items-center gap-1.5 px-4 py-2 border border-gray-200 text-gray-600 text-xs font-semibold rounded-lg hover:bg-gray-50 transition-all">
                        <Download size={12} /> Certificate
                      </Link>
                    </div>
                  </div>
                </div>

                {/* Price breakdown */}
                <div className="mt-4 pt-4 border-t border-gray-50 flex flex-wrap gap-6 text-xs text-gray-500">
                  <span>Course: ₹{order.amount.toLocaleString('en-IN')}</span>
                  <span>GST (18%): ₹{order.gst.toLocaleString('en-IN')}</span>
                  <span className="font-semibold text-[#071A30]">Total: ₹{(order.amount + order.gst).toLocaleString('en-IN')}</span>
                </div>
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  )
}
