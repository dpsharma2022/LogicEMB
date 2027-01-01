'use client'

import { useEffect, useState } from 'react'
import { Users, BookOpen, Folder, TrendingUp, Sparkles, IndianRupee, Percent } from 'lucide-react'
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
  const paidShare = courses.length > 0 ? Math.round((paidCourses / courses.length) * 100) : 0
  const freeShare = courses.length > 0 ? 100 - paidShare : 0
  const totalRevenue = courses.reduce((sum, course) => sum + Number(course.price || 0), 0)

  const stats = [
    { title: 'Published Courses', value: courses.length, icon: Folder, color: 'bg-blue-500' },
    { title: 'Total Users', value: users, icon: Users, color: 'bg-green-500' },
    { title: 'Paid Courses', value: paidCourses, icon: TrendingUp, color: 'bg-purple-500' },
    { title: 'Free Courses', value: freeCourses, icon: BookOpen, color: 'bg-orange-500' },
  ]

  return (
    <div className="space-y-8">
      {/* Hero summary */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#071A30] via-[#0d2b4e] to-[#123a63] p-6 text-white sm:p-7">
        <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-[#E65100]/30 blur-3xl" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 right-24 h-40 w-40 rounded-full bg-[#F4511E]/20 blur-3xl" />
        <div className="relative flex flex-wrap items-end justify-between gap-6">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-orange-200 ring-1 ring-inset ring-white/15">
              <Sparkles size={13} /> Live overview
            </span>
            <h1 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">Platform analytics</h1>
            <p className="mt-1.5 max-w-lg text-sm text-slate-300">
              A snapshot of your catalogue, learners and pricing in real time.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <div className="rounded-2xl bg-white/10 px-4 py-3 ring-1 ring-inset ring-white/15 backdrop-blur">
              <p className="text-xs text-slate-300">Catalogue value</p>
              <p className="mt-1 flex items-center gap-1 text-xl font-bold tabular-nums">
                <IndianRupee size={16} />{totalRevenue.toLocaleString('en-IN')}
              </p>
            </div>
            <div className="rounded-2xl bg-white/10 px-4 py-3 ring-1 ring-inset ring-white/15 backdrop-blur">
              <p className="text-xs text-slate-300">Paid ratio</p>
              <p className="mt-1 flex items-center gap-1 text-xl font-bold tabular-nums">
                <Percent size={16} />{paidShare}
              </p>
            </div>
          </div>
        </div>
      </section>

      {failed && <p role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">Analytics data could not be loaded. Check the admin session and API connection.</p>}

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => <StatsCard key={stat.title} {...stat} />)}
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(240px,0.7fr)]">
        {/* Course pricing list */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
            <div>
              <h3 className="text-base font-bold text-[#071A30]">Course pricing</h3>
              <p className="mt-0.5 text-xs text-slate-500">{courses.length} published {courses.length === 1 ? 'course' : 'courses'}</p>
            </div>
            <BookOpen size={18} className="text-slate-300" />
          </div>
          {loading ? (
            <div className="space-y-3 p-6">
              {[1, 2, 3].map((i) => <div key={i} className="h-10 animate-pulse rounded-xl bg-slate-100" />)}
            </div>
          ) : courses.length === 0 ? (
            <p className="px-6 py-10 text-center text-sm text-slate-500">No published courses found.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {courses.map((course) => {
                const price = Number(course.price)
                const isFree = price === 0
                return (
                  <li key={course.id} className="flex items-center justify-between gap-4 px-6 py-3.5 transition-colors hover:bg-slate-50">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${isFree ? 'bg-emerald-50 text-emerald-600' : 'bg-orange-50 text-[#E65100]'}`}>
                        {isFree ? <BookOpen size={16} /> : <IndianRupee size={16} />}
                      </span>
                      <span className="truncate text-sm font-medium text-slate-800">{course.title}</span>
                    </div>
                    <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold tabular-nums ${isFree ? 'bg-emerald-50 text-emerald-700' : 'bg-[#FFF3E8] text-[#C84A12]'}`}>
                      {isFree ? 'Free' : `₹${price.toLocaleString('en-IN')}`}
                    </span>
                  </li>
                )
              })}
            </ul>
          )}
        </section>

        {/* Pricing split */}
        <section className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6">
          <h3 className="text-base font-bold text-[#071A30]">Pricing split</h3>
          <p className="mt-0.5 text-xs text-slate-500">Free vs paid distribution</p>

          <div className="mt-6 flex h-3 w-full overflow-hidden rounded-full bg-slate-100">
            <div className="h-full bg-gradient-to-r from-[#E65100] to-[#BF360C] transition-[width] duration-500" style={{ width: `${paidShare}%` }} />
            <div className="h-full bg-gradient-to-r from-emerald-400 to-emerald-600 transition-[width] duration-500" style={{ width: `${freeShare}%` }} />
          </div>

          <div className="mt-6 space-y-4">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-sm text-slate-600">
                <span className="h-2.5 w-2.5 rounded-full bg-[#E65100]" /> Paid courses
              </span>
              <span className="text-sm font-bold tabular-nums text-slate-800">{paidCourses} · {paidShare}%</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-sm text-slate-600">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /> Free courses
              </span>
              <span className="text-sm font-bold tabular-nums text-slate-800">{freeCourses} · {freeShare}%</span>
            </div>
          </div>

          <div className="mt-auto pt-6">
            <div className="rounded-2xl bg-[#F7F8FA] p-4">
              <p className="text-xs text-slate-500">Total learners</p>
              <p className="mt-1 text-2xl font-bold tabular-nums text-[#0B2239]">{users}</p>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
