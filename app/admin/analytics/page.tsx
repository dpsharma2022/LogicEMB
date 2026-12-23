'use client'

import { useEffect, useState } from 'react'
import { Users, BookOpen, Folder, TrendingUp } from 'lucide-react'
import { StatsCard } from '@/components/admin/StatsCard'
import { apiRequest } from '@/lib/api-client'

interface Course { id: number; title: string; price: number; is_published: boolean }
interface AdminUsers { data?: unknown[] }

export default function AnalyticsPage() {
  const [courses, setCourses] = useState<Course[]>([])
  const [users, setUsers] = useState(0)
  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const token = localStorage.getItem('logicemb_token') ?? ''
    Promise.all([
      apiRequest<Course[]>('/courses/'),
      apiRequest<AdminUsers>('/users/admin/list', { token }),
    ]).then(([courseList, userResult]) => {
      setCourses(Array.isArray(courseList) ? courseList : [])
      setUsers(Array.isArray(userResult?.data) ? userResult.data.length : 0)
    }).catch(() => setFailed(true)).finally(() => setLoading(false))
  }, [])

  const paidCourses = courses.filter((course) => Number(course.price) > 0).length
  const freeCourses = courses.length - paidCourses
  const stats = [
    { title: 'Published Courses', value: courses.length, icon: Folder, color: 'bg-blue-500' },
    { title: 'Total Users', value: users, icon: Users, color: 'bg-green-500' },
    { title: 'Paid Courses', value: paidCourses, icon: TrendingUp, color: 'bg-purple-500' },
    { title: 'Free Courses', value: freeCourses, icon: BookOpen, color: 'bg-orange-500' },
  ]

  return (
    <div className="space-y-8">
      {failed && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">Analytics data could not be loaded. Check the admin session and API connection.</p>}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => <StatsCard key={stat.title} {...stat} />)}
      </div>
      <section className="rounded-xl border border-gray-200 bg-white p-6">
        <h3 className="mb-5 text-lg font-bold text-[#071A30]">Course pricing</h3>
        {loading ? <p className="text-sm text-gray-500">Loading course data…</p> : courses.length === 0 ? <p className="text-sm text-gray-500">No published courses found.</p> : (
          <div className="divide-y divide-gray-100">
            {courses.map((course) => <div key={course.id} className="flex items-center justify-between gap-4 py-3 text-sm">
              <span className="font-medium text-gray-900">{course.title}</span>
              <span className="shrink-0 text-gray-600">{Number(course.price) === 0 ? 'Free' : `₹${Number(course.price).toLocaleString('en-IN')}`}</span>
            </div>)}
          </div>
        )}
      </section>
    </div>
  )
}
