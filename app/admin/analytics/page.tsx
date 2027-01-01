'use client'

import { useEffect, useState } from 'react'
import {
  Users,
  BookOpen,
  Folder,
  TrendingUp,
  TrendingDown,
  Sparkles,
  IndianRupee,
  Percent,
  UserPlus,
  CalendarClock,
  CalendarDays,
  CalendarRange,
  LucideIcon,
} from 'lucide-react'
import { StatsCard } from '@/components/admin/StatsCard'
import { apiRequest } from '@/lib/api-client'

interface Course { id: number; title: string; price: number; is_published: boolean }
interface AdminUserRow { id: number; full_name: string; email: string; role: string; created_at?: string }
interface AdminUsers { data?: AdminUserRow[] }

type RangeKey = 'today' | 'week' | 'month'

const RANGES: { key: RangeKey; label: string; days: number; previousLabel: string; icon: LucideIcon }[] = [
  { key: 'today', label: 'Today', days: 1, previousLabel: 'vs yesterday', icon: CalendarClock },
  { key: 'week', label: 'This week', days: 7, previousLabel: 'vs previous 7 days', icon: CalendarDays },
  { key: 'month', label: 'This month', days: 30, previousLabel: 'vs previous 30 days', icon: CalendarRange },
]

/** Backend sends "YYYY-MM-DD HH:MM:SS" — normalise it so every browser parses it the same way. */
function parseCreatedAt(value?: string): Date | null {
  if (!value) return null
  const parsed = new Date(value.includes('T') ? value : value.replace(' ', 'T'))
  return Number.isNaN(parsed.getTime()) ? null : parsed
}

function startOfDay(date: Date) {
  const copy = new Date(date)
  copy.setHours(0, 0, 0, 0)
  return copy
}

function addDays(date: Date, days: number) {
  const copy = new Date(date)
  copy.setDate(copy.getDate() + days)
  return copy
}

export default function AnalyticsPage() {
  const [courses, setCourses] = useState<Course[]>([])
  const [users, setUsers] = useState<AdminUserRow[]>([])
  const [rangeKey, setRangeKey] = useState<RangeKey>('today')
  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const token = localStorage.getItem('logicemb_token') ?? ''
    Promise.all([
      apiRequest<Course[]>('/courses/'),
      apiRequest<AdminUsers>('/users/admin/list', { token }),
    ]).then(([courseList, userResult]) => {
      setCourses(Array.isArray(courseList) ? courseList : [])
      setUsers(Array.isArray(userResult?.data) ? userResult.data : [])
    }).catch(() => setFailed(true)).finally(() => setLoading(false))
  }, [])

  // ---- Catalogue metrics ----
  const totalUsers = users.length
  const paidCourses = courses.filter((course) => Number(course.price) > 0).length
  const freeCourses = courses.length - paidCourses
  const paidShare = courses.length > 0 ? Math.round((paidCourses / courses.length) * 100) : 0
  const freeShare = courses.length > 0 ? 100 - paidShare : 0
  const totalRevenue = courses.reduce((sum, course) => sum + Number(course.price || 0), 0)

  const stats = [
    { title: 'Total Users', value: totalUsers, icon: Users, color: 'bg-green-500' },
    { title: 'Published Courses', value: courses.length, icon: Folder, color: 'bg-blue-500' },
    { title: 'Paid Courses', value: paidCourses, icon: TrendingUp, color: 'bg-purple-500' },
    { title: 'Free Courses', value: freeCourses, icon: BookOpen, color: 'bg-orange-500' },
  ]

  // ---- New signups ----
  const now = new Date()
  const todayStart = startOfDay(now)
  const signupDates = users
    .map((user) => parseCreatedAt(user.created_at))
    .filter((date): date is Date => date !== null)

  const countBetween = (start: Date, end: Date) => signupDates.filter((date) => date >= start && date < end).length

  const rangeStats = RANGES.map((range) => {
    const start = addDays(todayStart, -(range.days - 1))
    const previousStart = addDays(start, -range.days)
    const current = countBetween(start, addDays(now, 1))
    const previous = countBetween(previousStart, start)
    return { ...range, current, previous, delta: current - previous }
  })

  const selected = rangeStats.find((range) => range.key === rangeKey) ?? rangeStats[0]
  const chartDays = selected.days === 1 ? 7 : selected.days
  const trend = Array.from({ length: chartDays }, (_, index) => {
    const day = addDays(todayStart, -(chartDays - 1 - index))
    return { date: day, count: countBetween(day, addDays(day, 1)) }
  })
  const peak = Math.max(1, ...trend.map((point) => point.count))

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

      {/* New signups */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#F4511E] to-[#BF360C] text-white shadow-lg ring-4 ring-orange-100">
              <UserPlus size={20} strokeWidth={2.2} />
            </span>
            <div>
              <h2 className="text-base font-bold text-[#071A30]">New signups</h2>
              <p className="mt-0.5 text-xs text-slate-500">Accounts created on LogicEMB — pick a period to focus on.</p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Live
          </span>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          {rangeStats.map((range) => {
            const active = range.key === rangeKey
            const noChange = range.current === 0 && range.previous === 0
            return (
              <button
                key={range.key}
                type="button"
                onClick={() => setRangeKey(range.key)}
                aria-pressed={active}
                aria-label={`Show new signups for ${range.label}`}
                className={`rounded-2xl border p-4 text-left transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-[#E65100]/30 ${
                  active
                    ? 'border-[#E65100]/40 bg-[#FFF5EE] shadow-[0_16px_30px_-22px_rgba(230,81,0,0.7)]'
                    : 'border-slate-200 bg-white hover:-translate-y-0.5 hover:border-slate-300'
                }`}
              >
                <span className={`flex items-center gap-1.5 text-xs font-medium ${active ? 'text-[#C84A12]' : 'text-slate-500'}`}>
                  <range.icon size={14} /> {range.label}
                </span>
                <p className="mt-2 text-3xl font-bold leading-none tabular-nums text-[#0B2239]">{loading ? '—' : range.current}</p>
                <p className={`mt-2 flex items-center gap-1 text-xs ${noChange ? 'text-slate-400' : range.delta >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
                  {!noChange && (range.delta >= 0 ? <TrendingUp size={13} /> : <TrendingDown size={13} />)}
                  {noChange ? 'No new signups yet' : `${range.delta >= 0 ? '+' : ''}${range.delta} ${range.previousLabel}`}
                </p>
              </button>
            )
          })}
        </div>

        <div className="mt-7">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">Daily signups</p>
            <p className="text-xs text-slate-400">Last {chartDays} days</p>
          </div>

          {loading ? (
            <div className="mt-4 h-[88px] animate-pulse rounded-xl bg-slate-100" />
          ) : (
            <>
              <div className="mt-4 flex items-end gap-1.5" style={{ height: 88 }}>
                {trend.map((point, index) => (
                  <div key={index} className="flex h-full flex-1 items-end">
                    <div
                      title={`${point.count} signup${point.count === 1 ? '' : 's'} on ${point.date.toLocaleDateString()}`}
                      className={`w-full rounded-t-md transition-[height] duration-500 ${
                        point.count > 0 ? 'bg-gradient-to-t from-[#E65100] to-[#F4511E]' : 'bg-slate-100'
                      }`}
                      style={{ height: `${point.count > 0 ? Math.max(8, (point.count / peak) * 100) : 4}%` }}
                    />
                  </div>
                ))}
              </div>
              <div className="mt-1.5 flex gap-1.5">
                {trend.map((point, index) => (
                  <span key={index} className="flex-1 text-center text-[9px] text-slate-400">
                    {chartDays <= 7 || index % 5 === 0 || index === chartDays - 1 ? point.date.getDate() : ''}
                  </span>
                ))}
              </div>
            </>
          )}

          {!loading && totalUsers === 0 && (
            <p className="mt-4 text-center text-sm text-slate-500">No accounts yet — signups will appear here.</p>
          )}
        </div>
      </section>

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
              <p className="mt-1 text-2xl font-bold tabular-nums text-[#0B2239]">{totalUsers}</p>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
