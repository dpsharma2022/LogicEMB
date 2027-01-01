'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/contexts/auth-context'
import { useRequireAuth } from '@/lib/hooks/useRequireAuth'
import { ArrowUpRight, BookOpen, ChevronRight, GraduationCap, LogOut, Mail, Settings, ShieldCheck, User, Sparkles } from 'lucide-react'

function getInitials(name?: string) {
  return (name || 'User').trim().split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase()
}

const roleLabels: Record<string, string> = {
  super_admin: 'Super Admin',
  admin: 'Administrator',
  user: 'Member',
  student: 'Member',
}

export default function ProfilePage() {
  const { user, signOut } = useAuth()
  const { isLoading } = useRequireAuth('/profile')
  const router = useRouter()

  if (isLoading) return (
    <div className="min-h-[60vh] flex items-center justify-center" role="status" aria-label="Loading profile">
      <div className="w-8 h-8 border-[3px] border-[#E65100] border-t-transparent rounded-full animate-spin" />
    </div>
  )
  if (!user) return null

  const isAdmin = user.role === 'admin' || user.role === 'super_admin'
  const roleLabel = roleLabels[user.role ?? ''] ?? 'Member'
  const handleSignOut = () => {
    signOut()
    router.replace('/')
  }

  const details = [
    { icon: User, label: 'Full name', value: user.full_name || 'Not provided' },
    { icon: Mail, label: 'Email address', value: user.email },
    { icon: ShieldCheck, label: 'Account type', value: roleLabel },
  ]

  return (
    <main className="min-h-[calc(100vh-5rem)] bg-[#F7F8FA] px-4 py-8 sm:px-6 lg:py-12">
      <div className="mx-auto max-w-5xl space-y-6">
        {/* Hero card */}
        <section className="animate-fade-up overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-[0_18px_45px_-30px_rgba(16,36,58,0.5)]">
          {/* Cover */}
          <div className="relative h-36 overflow-hidden bg-gradient-to-br from-[#071A30] via-[#0d2b4e] to-[#123a63] sm:h-44">
            <div aria-hidden="true" className="pointer-events-none absolute -right-10 -top-16 h-44 w-44 rounded-full bg-[#E65100]/40 blur-3xl" />
            <div aria-hidden="true" className="pointer-events-none absolute bottom-[-4rem] left-1/3 h-36 w-36 rounded-full bg-[#F4511E]/25 blur-3xl" />
            <div className="relative flex items-start justify-between gap-3 p-5 sm:p-6">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-orange-200 ring-1 ring-inset ring-white/15">
                <Sparkles size={13} /> Account
              </span>
              <Link
                href="/settings"
                className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-medium text-white backdrop-blur transition hover:bg-white/20 focus:outline-none focus:ring-2 focus:ring-white/40"
              >
                <Settings size={16} /> Account settings
              </Link>
            </div>
          </div>

          {/* Identity */}
          <div className="px-5 pb-6 pt-4 sm:px-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
              <div className="-mt-16 shrink-0 sm:-mt-20">
                {user.avatar_url ? (
                  <img
                    src={user.avatar_url}
                    alt={user.full_name || 'Profile photo'}
                    className="h-24 w-24 rounded-full object-cover ring-4 ring-white shadow-[0_10px_25px_-12px_rgba(7,26,48,0.6)]"
                  />
                ) : (
                  <div className="flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-[#F4511E] to-[#BF360C] text-3xl font-bold text-white ring-4 ring-white shadow-[0_10px_25px_-12px_rgba(7,26,48,0.6)]">
                    {getInitials(user.full_name)}
                  </div>
                )}
              </div>

              <div className="min-w-0 flex-1">
                <h1 className="truncate text-2xl font-bold tracking-tight text-[#0B2239] sm:text-3xl">
                  {user.full_name || 'LogicEMB member'}
                </h1>
                <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-2">
                  <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${isAdmin ? 'bg-orange-50 text-[#C84A12] ring-1 ring-inset ring-orange-100' : 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-100'}`}>
                    <ShieldCheck size={13} /> {roleLabel}
                  </span>
                  <span className="inline-flex min-w-0 items-center gap-1.5 text-sm text-slate-500">
                    <Mail size={14} className="shrink-0" /> <span className="truncate">{user.email}</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Detail tiles */}
            <div className="mt-7 grid gap-4 sm:grid-cols-3">
              {details.map((detail) => (
                <div key={detail.label} className="flex items-start gap-3 rounded-2xl border border-slate-100 bg-[#FBFCFD] p-4 transition-colors hover:border-slate-200">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#C84A12] shadow-sm ring-1 ring-slate-100">
                    <detail.icon size={18} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-slate-500">{detail.label}</p>
                    <p className="mt-0.5 truncate text-sm font-medium text-slate-800">{detail.value}</p>
                  </div>
                </div>
              ))}
            </div>

            <Link href="/settings" className="group mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-[#C84A12] hover:text-[#A33A0B]">
              Manage account details <ArrowUpRight size={15} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>
        </section>

        {/* Continue learning */}
        <section className="grid gap-6 lg:grid-cols-2">
          <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white">
            <div className="border-b border-slate-100 px-5 py-4">
              <h2 className="text-sm font-bold text-[#0B2239]">Continue learning</h2>
              <p className="mt-0.5 text-xs text-slate-500">Pick up where you left off.</p>
            </div>
            <div className="divide-y divide-slate-100">
              <Link href="/my-courses" className="group flex items-center gap-3 px-5 py-4 transition hover:bg-orange-50/50">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FFF3E8] text-[#C84A12] transition-transform group-hover:scale-105"><BookOpen size={19} /></span>
                <span className="min-w-0 flex-1"><span className="block text-sm font-medium text-slate-800">My courses</span><span className="mt-0.5 block text-xs text-slate-500">View your enrolled courses</span></span>
                <ChevronRight size={18} className="text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-[#C84A12]" />
              </Link>
              <Link href="/courses" className="group flex items-center gap-3 px-5 py-4 transition hover:bg-orange-50/50">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-100 text-slate-600 transition-transform group-hover:scale-105"><GraduationCap size={20} /></span>
                <span className="min-w-0 flex-1"><span className="block text-sm font-medium text-slate-800">Explore courses</span><span className="mt-0.5 block text-xs text-slate-500">Find your next subject</span></span>
                <ChevronRight size={18} className="text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-[#C84A12]" />
              </Link>
              {isAdmin && (
                <Link href="/admin" className="group flex items-center gap-3 px-5 py-4 transition hover:bg-orange-50/50">
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-100 text-slate-600 transition-transform group-hover:scale-105"><ShieldCheck size={18} /></span>
                  <span className="min-w-0 flex-1"><span className="block text-sm font-medium text-slate-800">Admin dashboard</span><span className="mt-0.5 block text-xs text-slate-500">Manage platform content</span></span>
                  <ChevronRight size={18} className="text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-[#C84A12]" />
                </Link>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-4">
            <div className="rounded-3xl border border-slate-200 bg-gradient-to-br from-[#FFF7F0] to-white p-6">
              <h2 className="text-sm font-bold text-[#0B2239]">Stay in the loop</h2>
              <p className="mt-1.5 text-sm text-slate-600">
                New tutorials, courses and hardware projects are added regularly. Keep exploring to build your skills.
              </p>
              <Link href="/tutorials" className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#E65100] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#BF360C]">
                Browse tutorials <ArrowUpRight size={15} />
              </Link>
            </div>
            <div className="rounded-3xl border border-slate-200 bg-white p-4">
              <button onClick={handleSignOut} className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-700 focus:outline-none focus:ring-2 focus:ring-red-100">
                <LogOut size={16} /> Sign out
              </button>
            </div>
          </div>
        </section>
      </div>
    </main>
  )
}
