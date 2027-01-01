'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Plus, Users, BookOpen, FileText, Folder, Clock, Briefcase, ArrowUpRight, TrendingUp } from 'lucide-react'
import { StatsCard } from '@/components/admin/StatsCard'
import { apiRequest } from '@/lib/api-client'

interface DashboardStats {
  users: number
  courses: number
  enrollments: number
  jobs: number
}

interface RecentUser {
  id: number
  full_name: string
  email: string
  role: string
  created_at: string
}

interface RecentCourse {
  id: number
  title: string
  price: number
  is_published: boolean
  created_at: string
}

const quickActions = [
  { href: '/admin/courses/add', label: 'Add Course', sub: 'Create new course', tile: 'from-violet-500 to-purple-600', glow: 'bg-violet-400' },
  { href: '/admin/tutorials/add', label: 'Add Tutorial', sub: 'Create new tutorial', tile: 'from-emerald-500 to-green-600', glow: 'bg-emerald-400' },
  { href: '/admin/projects/add', label: 'Add Project', sub: 'Create new project', tile: 'from-orange-500 to-[#BF360C]', glow: 'bg-orange-400' },
  { href: '/admin/careers/add', label: 'Add Job', sub: 'Post a new job', tile: 'from-blue-500 to-indigo-600', glow: 'bg-blue-400' },
]

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats>({ users: 0, courses: 0, enrollments: 0, jobs: 0 })
  const [recentUsers, setRecentUsers] = useState<RecentUser[]>([])
  const [recentCourses, setRecentCourses] = useState<RecentCourse[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = typeof window !== 'undefined' ? (localStorage.getItem('logicemb_token') ?? '') : ''

    Promise.allSettled([
      apiRequest<{ data: RecentUser[] }>('/users/admin/list', { token }),
      apiRequest<RecentCourse[]>('/courses/'),
      apiRequest<{ data: { count: number } }>('/courses/admin/enrollment-stats', { token }),
      apiRequest<unknown[]>('/careers/admin/jobs', { token }),
    ]).then(([usersRes, coursesRes, enrollRes, jobsRes]) => {
      const users = usersRes.status === 'fulfilled' ? (usersRes.value?.data ?? []) : []
      const courses = coursesRes.status === 'fulfilled' ? (coursesRes.value as RecentCourse[]) : []
      const jobs = jobsRes.status === 'fulfilled' ? (jobsRes.value as unknown[]) : []
      const enrollCount = enrollRes.status === 'fulfilled' ? (enrollRes.value?.data?.count ?? 0) : 0

      setStats({
        users: Array.isArray(users) ? users.length : 0,
        courses: Array.isArray(courses) ? courses.length : 0,
        enrollments: enrollCount,
        jobs: Array.isArray(jobs) ? jobs.length : 0,
      })

      if (Array.isArray(users)) {
        setRecentUsers(users.slice(0, 5))
      }
      if (Array.isArray(courses)) {
        setRecentCourses([...courses].sort((a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        ).slice(0, 5))
      }

      setLoading(false)
    })
  }, [])

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-32 bg-gray-200 rounded-2xl" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => <div key={i} className="h-32 bg-gray-200 rounded-2xl" />)}
        </div>
        <div className="h-64 bg-gray-200 rounded-2xl" />
      </div>
    )
  }

  const today = new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })

  return (
    <div className="space-y-8">
      {/* Welcome hero */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#071A30] via-[#0d2b4e] to-[#123a63] p-6 text-white sm:p-7">
        <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-24 h-56 w-56 rounded-full bg-[#E65100]/30 blur-3xl" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-28 right-28 h-44 w-44 rounded-full bg-[#F4511E]/20 blur-3xl" />
        <div className="relative flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-orange-200">{today}</p>
            <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">Welcome back to LogicEMB</h1>
            <p className="mt-1.5 max-w-lg text-sm text-slate-300">
              Here&apos;s how your platform is performing today. Manage content, learners and postings from one place.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <div className="rounded-2xl bg-white/10 px-4 py-3 ring-1 ring-inset ring-white/15 backdrop-blur">
              <p className="text-xs text-slate-300">Enrollments</p>
              <p className="mt-1 flex items-center gap-1 text-xl font-bold tabular-nums"><TrendingUp size={16} />{stats.enrollments}</p>
            </div>
            <div className="rounded-2xl bg-white/10 px-4 py-3 ring-1 ring-inset ring-white/15 backdrop-blur">
              <p className="text-xs text-slate-300">Learners</p>
              <p className="mt-1 text-xl font-bold tabular-nums">{stats.users}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard title="Total Users" value={stats.users} change="" icon={Users} color="bg-blue-500" />
        <StatsCard title="Total Courses" value={stats.courses} change="" icon={FileText} color="bg-purple-500" />
        <StatsCard title="Enrollments" value={stats.enrollments} change="" icon={BookOpen} color="bg-green-500" />
        <StatsCard title="Job Postings" value={stats.jobs} change="" icon={Briefcase} color="bg-orange-500" />
      </div>

      {/* Quick Actions */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="mb-5 flex items-center justify-between">
          <h3 className="text-base font-bold text-[#071A30]">Quick Actions</h3>
          <span className="text-xs text-slate-400">Create something new</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {quickActions.map((a) => (
            <Link key={a.href} href={a.href}
              className="group relative flex items-center gap-3 overflow-hidden rounded-2xl border border-slate-200 px-4 py-3.5 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#E65100]/30 hover:shadow-[0_16px_30px_-18px_rgba(230,81,0,0.55)]">
              <span aria-hidden="true" className={`pointer-events-none absolute -right-6 -top-8 h-20 w-20 rounded-full ${a.glow} opacity-0 blur-2xl transition-opacity duration-300 group-hover:opacity-40`} />
              <span className={`relative flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br ${a.tile} text-white shadow-md transition-transform duration-300 group-hover:scale-105`}>
                <Plus size={20} />
              </span>
              <span className="relative min-w-0 flex-1">
                <span className="block text-sm font-medium text-slate-900">{a.label}</span>
                <span className="block text-xs text-slate-500">{a.sub}</span>
              </span>
              <ArrowUpRight size={16} className="relative shrink-0 text-slate-300 transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#E65100]" />
            </Link>
          ))}
        </div>
      </section>

      {/* Recent Data */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Users */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
            <h3 className="text-base font-bold text-[#071A30]">Recent Users</h3>
            <Link href="/admin/users" className="text-sm font-medium text-[#E65100] hover:underline">View All</Link>
          </div>
          {recentUsers.length === 0 ? (
            <p className="px-6 py-12 text-center text-sm text-slate-400">No users yet</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {recentUsers.map((user) => (
                <div key={user.id} className="flex items-center justify-between px-6 py-3.5 transition-colors hover:bg-slate-50">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#F4511E] to-[#BF360C] text-sm font-bold text-white shadow-sm">
                      {user.full_name.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-900">{user.full_name}</p>
                      <p className="truncate text-xs text-slate-500">{user.email}</p>
                    </div>
                  </div>
                  <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${user.role === 'admin' || user.role === 'super_admin' ? 'bg-orange-100 text-orange-700' : 'bg-emerald-100 text-emerald-700'}`}>
                    {user.role}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Recent Courses */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
            <h3 className="text-base font-bold text-[#071A30]">Recent Courses</h3>
            <Link href="/admin/courses" className="text-sm font-medium text-[#E65100] hover:underline">View All</Link>
          </div>
          {recentCourses.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <p className="mb-3 text-sm text-slate-400">No courses yet</p>
              <Link href="/admin/courses/add" className="text-xs font-medium text-[#E65100] hover:underline">+ Add First Course</Link>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {recentCourses.map((course) => (
                <div key={course.id} className="flex items-center justify-between gap-3 px-6 py-3.5 transition-colors hover:bg-slate-50">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
                      <Folder size={16} />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-900">{course.title}</p>
                      <div className="mt-0.5 flex items-center gap-3">
                        <span className="flex items-center gap-1 text-xs text-slate-400">
                          <Clock size={11} />
                          {new Date(course.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                        </span>
                        <span className="text-xs text-slate-400">{course.price === 0 ? 'Free' : `₹${course.price}`}</span>
                      </div>
                    </div>
                  </div>
                  <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${course.is_published ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>
                    {course.is_published ? 'Live' : 'Draft'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
