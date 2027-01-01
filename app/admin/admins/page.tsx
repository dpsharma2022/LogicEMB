'use client'

import { useCallback, useEffect, useState } from 'react'
import { Plus, Trash2, ShieldCheck, X } from 'lucide-react'
import { ConfirmModal } from '@/components/admin/Modal'
import { useToast } from '@/components/admin/Toast'
import { apiRequest } from '@/lib/api-client'

interface AdminAccount {
  id: number
  full_name: string
  email: string
  role: string
  created_at: string
}

export default function AdminAccountsPage() {
  const { showToast } = useToast()
  const [admins, setAdmins] = useState<AdminAccount[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ full_name: '', email: '', password: '' })
  const [saving, setSaving] = useState(false)
  const [toDelete, setToDelete] = useState<AdminAccount | null>(null)

  const token = typeof window !== 'undefined' ? localStorage.getItem('logicemb_token') ?? '' : ''

  const loadAdmins = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const res = await apiRequest<{ data: AdminAccount[] }>('/users/admin/admins', { token })
      setAdmins(Array.isArray(res?.data) ? res.data : [])
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not load admin accounts')
    } finally {
      setLoading(false)
    }
  }, [token])

  useEffect(() => {
    void loadAdmins()
  }, [loadAdmins])

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      await apiRequest('/users/admin/admins', {
        method: 'POST',
        token,
        body: JSON.stringify(form),
      })
      showToast('Admin account created successfully', 'success')
      setForm({ full_name: '', email: '', password: '' })
      setShowForm(false)
      await loadAdmins()
    } catch (cause) {
      showToast(cause instanceof Error ? cause.message : 'Could not create admin account', 'error')
    } finally {
      setSaving(false)
    }
  }

  const confirmDelete = async () => {
    if (!toDelete) return
    try {
      await apiRequest(`/users/admin/admins/${toDelete.id}`, { method: 'DELETE', token })
      showToast('Admin account deleted successfully', 'success')
      setToDelete(null)
      await loadAdmins()
    } catch (cause) {
      showToast(cause instanceof Error ? cause.message : 'Could not delete admin account', 'error')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#071A30]">Admin Accounts</h1>
          <p className="text-sm text-gray-500 mt-1">
            Super admin only — create or remove additional admin accounts.
          </p>
        </div>
        <button
          onClick={() => setShowForm((v) => !v)}
          className="inline-flex items-center gap-2 rounded-lg bg-[#E65100] px-4 py-2 text-sm font-medium text-white hover:bg-[#BF360C] transition-colors"
        >
          {showForm ? <X size={16} /> : <Plus size={16} />}
          {showForm ? 'Cancel' : 'Create Admin'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="rounded-xl border border-gray-200 bg-white p-6 space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div>
              <label className="block text-sm text-gray-700 mb-1.5">Full Name</label>
              <input
                value={form.full_name}
                onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                required
                minLength={2}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[#E65100] focus:outline-none focus:ring-2 focus:ring-orange-100"
                placeholder="Jane Admin"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-700 mb-1.5">Email</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[#E65100] focus:outline-none focus:ring-2 focus:ring-orange-100"
                placeholder="jane@logicemb.com"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-700 mb-1.5">Password</label>
              <input
                type="password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                required
                minLength={8}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[#E65100] focus:outline-none focus:ring-2 focus:ring-orange-100"
                placeholder="Min. 8 characters"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-lg bg-[#E65100] px-5 py-2 text-sm font-medium text-white hover:bg-[#BF360C] transition-colors disabled:opacity-60"
          >
            {saving ? 'Creating…' : 'Create Admin Account'}
          </button>
        </form>
      )}

      {error && (
        <div className="flex items-center justify-between rounded-lg border border-red-200 bg-red-50 p-4">
          <p className="text-sm text-red-700">{error}</p>
          <button onClick={() => void loadAdmins()} className="text-sm font-medium text-red-700 underline">Retry</button>
        </div>
      )}

      <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
            <tr>
              <th className="px-4 py-3">Admin</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Created</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (
              <tr><td colSpan={4} className="px-4 py-10 text-center text-gray-500">Loading admin accounts…</td></tr>
            ) : admins.length === 0 ? (
              <tr><td colSpan={4} className="px-4 py-10 text-center text-gray-500">No admin accounts yet. Create one above.</td></tr>
            ) : (
              admins.map((admin) => (
                <tr key={admin.id}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-orange-100 text-sm font-bold text-[#E65100]">
                        {admin.full_name?.charAt(0)?.toUpperCase() || 'A'}
                      </div>
                      <div>
                        <p className="font-normal text-gray-900">{admin.full_name}</p>
                        <p className="text-xs text-gray-500">{admin.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center gap-1 rounded bg-orange-100 px-2 py-1 text-xs text-orange-800">
                      <ShieldCheck size={12} /> {admin.role}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-600">
                    {admin.created_at ? new Date(admin.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => setToDelete(admin)}
                      className="inline-flex items-center gap-1 rounded p-2 text-red-600 hover:bg-red-50"
                      aria-label={`Delete ${admin.email}`}
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <ConfirmModal
        isOpen={!!toDelete}
        onClose={() => setToDelete(null)}
        onConfirm={() => void confirmDelete()}
        title="Delete Admin Account"
        message={`Are you sure you want to delete the admin account "${toDelete?.email}"? This cannot be undone.`}
        confirmLabel="Delete"
        variant="danger"
      />
    </div>
  )
}
