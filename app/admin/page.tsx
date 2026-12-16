'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Plus, Users, BookOpen, FileText, Folder, Clock, Briefcase } from 'lucide-react'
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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => <div key={i} className="h-28 bg-gray-200 rounded-xl" />)}
        </div>
        <div className="h-64 bg-gray-200 rounded-xl" />
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard title="Total Users" value={stats.users} change="" icon={Users} color="bg-blue-500" />
        <StatsCard title="Total Courses" value={stats.courses} change="" icon={FileText} color="bg-purple-500" />
        <StatsCard title="Enrollments" value={stats.enrollments} change="" icon={BookOpen} color="bg-green-500" />
        <StatsCard title="Job Postings" value={stats.jobs} change="" icon={Briefcase} color="bg-orange-500" />
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h3 className="text-lg font-bold text-[#071A30] mb-4">Quick Actions</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { href: '/admin/courses/add', label: 'Add Course', sub: 'Create new course', bg: 'bg-purple-100', color: 'text-purple-600' },
            { href: '/admin/tutorials/add', label: 'Add Tutorial', sub: 'Create new tutorial', bg: 'bg-green-100', color: 'text-green-600' },
            { href: '/admin/projects/add', label: 'Add Project', sub: 'Create new project', bg: 'bg-orange-100', color: 'text-orange-600' },
            { href: '/admin/careers/add', label: 'Add Job', sub: 'Post a new job', bg: 'bg-blue-100', color: 'text-blue-600' },
          ].map((a) => (
            <Link key={a.href} href={a.href}
              className="flex items-center gap-3 px-4 py-3 border border-gray-200 rounded-xl hover:border-[#E65100] hover:bg-orange-50 transition-colors">
              <div className={`w-10 h-10 ${a.bg} rounded-lg flex items-center justify-center`}>
                <Plus className={a.color} size={20} />
              </div>
              <div>
                <p className="font-semibold text-sm text-gray-900">{a.label}</p>
                <p className="text-xs text-gray-500">{a.sub}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Recent Data */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Users */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-[#071A30]">Recent Users</h3>
            <Link href="/admin/users" className="text-[#E65100] text-sm font-medium hover:underline">View All</Link>
          </div>
          {recentUsers.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-8">No users yet</p>
          ) : (
            <div className="space-y-3">
              {recentUsers.map((user) => (
                <div key={user.id} className="flex items-center justify-between py-2.5 border-b border-gray-100 last:border-0">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 bg-gradient-to-br from-[#F4511E] to-[#BF360C] rounded-full flex items-center justify-center font-bold text-white text-sm">
                      {user.full_name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-semibold text-sm text-gray-900">{user.full_name}</p>
                      <p className="text-xs text-gray-500">{user.email}</p>
                    </div>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${user.role === 'admin' ? 'bg-orange-100 text-orange-700' : 'bg-green-100 text-green-700'}`}>
                    {user.role}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Courses */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-[#071A30]">Recent Courses</h3>
            <Link href="/admin/courses" className="text-[#E65100] text-sm font-medium hover:underline">View All</Link>
          </div>
          {recentCourses.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-sm text-gray-400 mb-3">No courses yet</p>
              <Link href="/admin/courses/add"
                className="text-xs text-[#E65100] font-semibold hover:underline">+ Add First Course</Link>
            </div>
          ) : (
            <div className="space-y-3">
              {recentCourses.map((course) => (
                <div key={course.id} className="flex items-start justify-between py-2.5 border-b border-gray-100 last:border-0">
                  <div className="flex-1 min-w-0 mr-3">
                    <p className="font-semibold text-sm text-gray-900 line-clamp-1">{course.title}</p>
                    <div className="flex items-center gap-3 mt-1">
                      <span className="text-xs text-gray-400 flex items-center gap-1">
                        <Clock size={11} />
                        {new Date(course.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                      </span>
                      <span className="text-xs text-gray-400">{course.price === 0 ? 'Free' : `₹${course.price}`}</span>
                    </div>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full font-medium shrink-0 ${course.is_published ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                    {course.is_published ? 'Live' : 'Draft'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
