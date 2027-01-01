'use client'

import { useCallback, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { DataTable, TableColumn } from '@/components/admin/DataTable'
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

export default function UsersPage() {
  const router = useRouter()
  const [users, setUsers] = useState<ApiUser[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadUsers = useCallback(async () => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('logicemb_token') ?? '' : ''
    setLoading(true)
    setError('')
    try {
      const res = await apiRequest<{ data: ApiUser[] }>('/users/admin/list', { token })
      setUsers(Array.isArray(res?.data) ? res.data : [])
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not load users')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadUsers()
  }, [loadUsers])

  const columns: TableColumn<ApiUser>[] = [
    {
      key: 'full_name',
      label: 'User',
      render: (user) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center font-bold text-gray-600">
            {user.full_name?.charAt(0)?.toUpperCase() || '?'}
          </div>
          <div>
            <p className="font-normal text-sm">{user.full_name}</p>
            <p className="text-xs text-gray-500">{user.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'role',
      label: 'Role',
      render: (user) => (
        <span className={`inline-block px-2 py-1 text-xs rounded ${roleStyles[user.role] ?? roleStyles.user}`}>
          {user.role}
        </span>
      ),
    },
    {
      key: 'created_at',
      label: 'Joined',
      render: (user) =>
        user.created_at ? new Date(user.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—',
    },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#071A30]">All Users</h1>
        <p className="text-sm text-gray-500 mt-1">Manage user accounts and permissions</p>
      </div>

      {error && (
        <div className="flex items-center justify-between rounded-lg border border-red-200 bg-red-50 p-4">
          <p className="text-sm text-red-700">{error}</p>
          <button onClick={() => void loadUsers()} className="text-sm font-medium text-red-700 underline">
            Retry
          </button>
        </div>
      )}

      <DataTable
        columns={columns}
        data={users}
        keyExtractor={(user) => String(user.id)}
        onEdit={(user) => router.push(`/admin/users/${user.id}`)}
        searchPlaceholder="Search users..."
      />

      {loading && <p className="text-sm text-gray-500">Loading users…</p>}
    </div>
  )
}
