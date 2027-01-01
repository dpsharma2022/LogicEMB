'use client'

import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { Mail, Calendar, Shield } from 'lucide-react'
import { apiRequest } from '@/lib/api-client'

interface ApiUser {
  id: number
  full_name: string
  email: string
  role: string
  created_at: string
}

const roleStyles: Record<string, string> = {
  super_admin: 'bg-purple-100 text-purple-800',
  admin: 'bg-orange-100 text-orange-800',
  user: 'bg-gray-100 text-gray-800',
}

export default function UserDetailPage() {
  const router = useRouter()
  const params = useParams()
  const [user, setUser] = useState<ApiUser | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const token = localStorage.getItem('logicemb_token') ?? ''
    apiRequest<{ data: ApiUser[] }>('/users/admin/list', { token })
      .then((res) => {
        const found = (res?.data ?? []).find((u) => String(u.id) === String(params.id))
        if (!found) setError('User not found.')
        else setUser(found)
      })
      .catch((cause) => setError(cause instanceof Error ? cause.message : 'Could not load user'))
      .finally(() => setLoading(false))
  }, [params.id])

  if (loading) {
    return <div className="text-center py-12 text-gray-500">Loading...</div>
  }

  if (error || !user) {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
          {error || 'User not found.'}
        </div>
        <button onClick={() => router.push('/admin/users')} className="px-6 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors">
          Back to Users
        </button>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* User Header */}
      <div className="bg-white rounded-xl border border-gray-200 p-8">
        <div className="flex items-start gap-6">
          <div className="w-20 h-20 bg-gray-200 rounded-full flex items-center justify-center font-bold text-3xl text-gray-600">
            {user.full_name?.charAt(0)?.toUpperCase() || '?'}
          </div>
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-[#071A30] mb-2">{user.full_name}</h1>
            <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
              <span className="flex items-center gap-2">
                <Mail size={16} />
                {user.email}
              </span>
              <span className="flex items-center gap-2">
                <Calendar size={16} />
                Joined {user.created_at ? new Date(user.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'}
              </span>
            </div>
            <div className="flex items-center gap-3 mt-4">
              <span className={`inline-block px-3 py-1 text-sm rounded ${roleStyles[user.role] ?? roleStyles.user}`}>
                <Shield size={14} className="inline mr-1" />
                {user.role}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-4">
        <button
          onClick={() => router.push('/admin/users')}
          className="px-6 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
        >
          Back to Users
        </button>
      </div>
    </div>
  )
}
