'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/contexts/auth-context'
import { useRequireAuth } from '@/lib/hooks/useRequireAuth'
import { ArrowUpRight, BookOpen, ChevronRight, GraduationCap, LogOut, Mail, Settings, ShieldCheck, User } from 'lucide-react'

function getInitials(name?: string) {
  return (name || 'User').trim().split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase()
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

  const isAdmin = user.role === 'admin'
  const handleSignOut = () => {
    signOut()
    router.replace('/')
  }

  return (
    <main className="min-h-[calc(100vh-5rem)] bg-[#F7F8FA] px-4 py-10 sm:px-6 lg:py-14">
      <div className="mx-auto max-w-5xl">
        <header className="mb-8 flex flex-col justify-between gap-5 border-b border-slate-200 pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="mb-2 text-xs font-normal uppercase tracking-[0.16em] text-[#C84A12]">Account</p>
            <h1 className="text-3xl font-bold tracking-tight text-[#10243A]">Your profile</h1>
            <p className="mt-2 text-sm text-slate-500">Your account details and learning shortcuts.</p>
          </div>
          <Link href="/settings" className="inline-flex w-fit items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-normal text-slate-700 transition hover:border-slate-400 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-orange-200">
            <Settings size={16} /> Account settings
          </Link>
        </header>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.7fr)_minmax(260px,0.8fr)]">
          <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-[0_2px_8px_rgba(16,36,58,0.04)]">
            <div className="h-1 bg-[#E65100]" />
            <div className="p-6 sm:p-8">
              <div className="flex items-center gap-4 border-b border-slate-100 pb-7">
                {user.avatar_url ? (
                  <img src={user.avatar_url} alt={user.full_name || 'Profile photo'} className="h-16 w-16 rounded-full object-cover ring-1 ring-[#F4D8C5]" />
                ) : (
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[#FFF3E8] text-xl font-normal text-[#C84A12] ring-1 ring-[#F4D8C5]">
                    {getInitials(user.full_name)}
                  </div>
                )}
                <div className="min-w-0">
                  <h2 className="truncate text-xl font-bold text-[#10243A]">{user.full_name || 'LogicEMB member'}</h2>
                  <span className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-normal text-slate-600">
                    <ShieldCheck size={14} className="text-[#C84A12]" /> {isAdmin ? 'Administrator' : 'Member'}
                  </span>
                </div>
              </div>

              <div className="grid gap-x-8 sm:grid-cols-2">
                <div className="flex gap-3 border-b border-slate-100 py-5">
                  <User size={18} className="mt-0.5 shrink-0 text-slate-400" />
                  <div className="min-w-0"><p className="text-xs font-normal text-slate-500">Full name</p><p className="mt-1 truncate text-sm font-normal text-slate-800">{user.full_name || 'Not provided'}</p></div>
                </div>
                <div className="flex gap-3 border-b border-slate-100 py-5">
                  <Mail size={18} className="mt-0.5 shrink-0 text-slate-400" />
                  <div className="min-w-0"><p className="text-xs font-normal text-slate-500">Email address</p><p className="mt-1 break-all text-sm font-normal text-slate-800">{user.email}</p></div>
                </div>
                <div className="flex gap-3 py-5 sm:border-b sm:border-slate-100">
                  <ShieldCheck size={18} className="mt-0.5 shrink-0 text-slate-400" />
                  <div><p className="text-xs font-normal text-slate-500">Account type</p><p className="mt-1 text-sm font-normal capitalize text-slate-800">{user.role || 'Member'}</p></div>
                </div>
                <Link href="/settings" className="group flex items-center justify-between gap-3 border-t border-slate-100 py-5 text-sm font-normal text-[#C84A12] hover:text-[#A33A0B] sm:border-t-0">
                  Manage account details <ArrowUpRight size={16} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>
              </div>
            </div>
          </section>

          <aside className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-[0_2px_8px_rgba(16,36,58,0.04)]">
            <div className="border-b border-slate-100 px-5 py-4"><h2 className="text-sm font-bold text-[#10243A]">Continue learning</h2><p className="mt-1 text-xs text-slate-500">Pick up where you left off.</p></div>
            <div className="flex-1 divide-y divide-slate-100">
              <Link href="/my-courses" className="group flex items-center gap-3 px-5 py-4 transition hover:bg-slate-50">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#FFF3E8] text-[#C84A12]"><BookOpen size={18} /></span>
                <span className="min-w-0 flex-1"><span className="block text-sm font-normal text-slate-800">My courses</span><span className="mt-0.5 block text-xs text-slate-500">View your enrolled courses</span></span>
                <ChevronRight size={17} className="text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-[#C84A12]" />
              </Link>
              <Link href="/courses" className="group flex items-center gap-3 px-5 py-4 transition hover:bg-slate-50">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 text-slate-600"><GraduationCap size={19} /></span>
                <span className="min-w-0 flex-1"><span className="block text-sm font-normal text-slate-800">Explore courses</span><span className="mt-0.5 block text-xs text-slate-500">Find your next subject</span></span>
                <ChevronRight size={17} className="text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-slate-700" />
              </Link>
              {isAdmin && <Link href="/admin" className="group flex items-center gap-3 px-5 py-4 transition hover:bg-slate-50"><span className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 text-slate-600"><ShieldCheck size={18} /></span><span className="min-w-0 flex-1"><span className="block text-sm font-normal text-slate-800">Admin dashboard</span><span className="mt-0.5 block text-xs text-slate-500">Manage platform content</span></span><ChevronRight size={17} className="text-slate-400" /></Link>}
            </div>
            <div className="border-t border-slate-100 p-4">
              <button onClick={handleSignOut} className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-normal text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-700 focus:outline-none focus:ring-2 focus:ring-red-100"><LogOut size={16} /> Sign out</button>
            </div>
          </aside>
        </div>
      </div>
    </main>
  )
}
