'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { User, Mail, Shield, BookOpen, Calendar, LogOut, ChevronRight } from 'lucide-react'
import { useAuth } from '@/lib/contexts/auth-context'

export default function ProfilePage() {
  const { user, token, isLoading, signOut } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!isLoading && (!user || !token)) {
      router.push('/login?redirect=/profile')
    }
  }, [isLoading, user, token, router])

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#F5F7FA] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-[#E65100] border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!user || !token) return null

  const initials = user.full_name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
  const joinDate = new Date().toLocaleDateString('en-IN', { year: 'numeric', month: 'long' })

  const handleSignOut = () => {
    signOut()
    router.push('/')
  }

  return (
    <div className="min-h-screen bg-[#F5F7FA] py-10 px-4">
      <div className="max-w-3xl mx-auto space-y-6">

        {/* Profile Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="h-24 bg-gradient-to-r from-[#F4511E] via-[#E65100] to-[#BF360C]" />
          <div className="px-8 pb-8">
            <div className="flex items-end gap-5 -mt-10 mb-6">
              <div className="w-20 h-20 rounded-2xl bg-white shadow-md border-4 border-white flex items-center justify-center">
                <span className="text-2xl font-bold bg-gradient-to-br from-[#F4511E] to-[#BF360C] bg-clip-text text-transparent">
                  {initials}
                </span>
              </div>
              <div className="pb-1">
                <h1 className="text-xl font-bold text-[#071A30]">{user.full_name}</h1>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-[#E65100] bg-orange-50 px-2.5 py-1 rounded-full border border-orange-100">
                  <Shield size={11} />
                  {user.role === 'admin' ? 'Admin' : 'Member'}                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl border border-gray-100">
                <div className="w-9 h-9 rounded-lg bg-orange-50 flex items-center justify-center shrink-0">
                  <User size={16} className="text-[#E65100]" />
                </div>
                <div>
                  <p className="text-xs text-gray-400 font-medium">Full Name</p>
                  <p className="text-sm font-semibold text-[#071A30]">{user.full_name}</p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl border border-gray-100">
                <div className="w-9 h-9 rounded-lg bg-orange-50 flex items-center justify-center shrink-0">
                  <Mail size={16} className="text-[#E65100]" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-gray-400 font-medium">Email</p>
                  <p className="text-sm font-semibold text-[#071A30] truncate">{user.email}</p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl border border-gray-100">
                <div className="w-9 h-9 rounded-lg bg-orange-50 flex items-center justify-center shrink-0">
                  <Calendar size={16} className="text-[#E65100]" />
                </div>
                <div>
                  <p className="text-xs text-gray-400 font-medium">Member Since</p>
                  <p className="text-sm font-semibold text-[#071A30]">{joinDate}</p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl border border-gray-100">
                <div className="w-9 h-9 rounded-lg bg-orange-50 flex items-center justify-center shrink-0">
                  <Shield size={16} className="text-[#E65100]" />
                </div>
                <div>
                  <p className="text-xs text-gray-400 font-medium">Account Type</p>
                  <p className="text-sm font-semibold text-[#071A30] capitalize">{user.role}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Links */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100">
          <div className="px-6 py-4 border-b border-gray-100">
            <h2 className="text-sm font-bold text-gray-500 uppercase tracking-wider">Quick Actions</h2>
          </div>
          <div className="divide-y divide-gray-50">
            <Link href="/my-courses"
              className="flex items-center justify-between px-6 py-4 hover:bg-gray-50 transition-colors group">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-orange-50 flex items-center justify-center">
                  <BookOpen size={18} className="text-[#E65100]" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#071A30]">My Courses</p>
                  <p className="text-xs text-gray-400">View your enrolled courses</p>
                </div>
              </div>
              <ChevronRight size={16} className="text-gray-300 group-hover:text-[#E65100] transition-colors" />
            </Link>

            <Link href="/courses"
              className="flex items-center justify-between px-6 py-4 hover:bg-gray-50 transition-colors group">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
                  <BookOpen size={18} className="text-blue-500" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#071A30]">Browse Courses</p>
                  <p className="text-xs text-gray-400">Explore all available courses</p>
                </div>
              </div>
              <ChevronRight size={16} className="text-gray-300 group-hover:text-blue-500 transition-colors" />
            </Link>

            {user.role === 'admin' && (
              <Link href="/admin"
                className="flex items-center justify-between px-6 py-4 hover:bg-gray-50 transition-colors group">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center">
                    <Shield size={18} className="text-purple-500" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#071A30]">Admin Panel</p>
                    <p className="text-xs text-gray-400">Manage platform content</p>
                  </div>
                </div>
                <ChevronRight size={16} className="text-gray-300 group-hover:text-purple-500 transition-colors" />
              </Link>
            )}
          </div>
        </div>

        {/* Sign Out */}
        <button onClick={handleSignOut}
          className="w-full flex items-center justify-center gap-2 py-3.5 border border-red-200 text-red-500 rounded-2xl hover:bg-red-50 transition-colors text-sm font-semibold">
          <LogOut size={16} />
          Sign Out
        </button>

      </div>
    </div>
  )
}
