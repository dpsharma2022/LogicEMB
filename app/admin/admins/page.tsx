'use client'

import { useCallback, useEffect, useState } from 'react'
import { Plus, Trash2, ShieldCheck, X, Pencil, Eye, EyeOff } from 'lucide-react'
import { ConfirmModal, Modal } from '@/components/admin/Modal'
import { useToast } from '@/components/admin/Toast'
import { apiRequest } from '@/lib/api-client'
import {
  ADMIN_FEATURES,
  PERMISSION_ACTIONS,
  defaultPermissions,
  summarizePermissions,
  type AdminPermissions,
  type PermissionAction,
} from '@/lib/admin/permissions'

interface AdminAccount {
  id: number
  full_name: string
  email: string
  role: string
  created_at: string
  permissions: AdminPermissions | null
}

function clonePermissions(permissions: AdminPermissions): AdminPermissions {
  const copy: AdminPermissions = {}
  for (const [key, value] of Object.entries(permissions)) {
    copy[key] = { ...value }
  }
  return copy
}

function emptyPermissions(): AdminPermissions {
  return ADMIN_FEATURES.reduce<AdminPermissions>((acc, feature) => {
    acc[feature.key] = { read: false, edit: false, delete: false }
    return acc
  }, {})
}

export default function AdminAccountsPage() {
  const { showToast } = useToast()
  const [admins, setAdmins] = useState<AdminAccount[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ full_name: '', email: '', password: '' })
  const [showCreatePassword, setShowCreatePassword] = useState(false)
  const [saving, setSaving] = useState(false)
  const [toDelete, setToDelete] = useState<AdminAccount | null>(null)

  // Edit modal state
  const [editing, setEditing] = useState<AdminAccount | null>(null)
  const [editName, setEditName] = useState('')
  const [editPermissions, setEditPermissions] = useState<AdminPermissions | null>(null)
  const [editSaving, setEditSaving] = useState(false)
  const [resetPassword, setResetPassword] = useState('')
  const [showResetPassword, setShowResetPassword] = useState(false)
  const [passwordSaving, setPasswordSaving] = useState(false)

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
        body: JSON.stringify({ ...form, permissions: defaultPermissions() }),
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

  const openEdit = (admin: AdminAccount) => {
    setEditing(admin)
    setEditName(admin.full_name ?? '')
    setEditPermissions(admin.permissions ? clonePermissions(admin.permissions) : null)
    setResetPassword('')
    setShowResetPassword(false)
  }

  const closeEdit = () => {
    setEditing(null)
    setEditName('')
    setEditPermissions(null)
    setResetPassword('')
    setShowResetPassword(false)
  }

  const togglePermission = (feature: string, action: PermissionAction, next: boolean) => {
    setEditPermissions((prev) => {
      const base = prev ? clonePermissions(prev) : defaultPermissions()
      const entry = { ...(base[feature] ?? { read: true, edit: true, delete: true }) }
      entry[action] = next
      return { ...base, [feature]: entry }
    })
  }

  const handleSaveEdit = async () => {
    if (!editing) return
    setEditSaving(true)
    try {
      await apiRequest(`/users/admin/admins/${editing.id}`, {
        method: 'PUT',
        token,
        body: JSON.stringify({ full_name: editName, permissions: editPermissions }),
      })
      showToast('Admin account updated successfully', 'success')
      closeEdit()
      await loadAdmins()
    } catch (cause) {
      showToast(cause instanceof Error ? cause.message : 'Could not update admin account', 'error')
    } finally {
      setEditSaving(false)
    }
  }

  const handleUpdatePassword = async () => {
    if (!editing) return
    if (resetPassword.length < 8) {
      showToast('Password must be at least 8 characters', 'error')
      return
    }
    setPasswordSaving(true)
    try {
      await apiRequest(`/users/admin/admins/${editing.id}/password`, {
        method: 'PUT',
        token,
        body: JSON.stringify({ password: resetPassword }),
      })
      showToast('Password updated successfully', 'success')
      setResetPassword('')
    } catch (cause) {
      showToast(cause instanceof Error ? cause.message : 'Could not update password', 'error')
    } finally {
      setPasswordSaving(false)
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

  const displayPermissions = editPermissions ?? defaultPermissions()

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
              <div className="relative">
                <input
                  type={showCreatePassword ? 'text' : 'password'}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  required
                  minLength={8}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 pr-10 text-sm focus:border-[#E65100] focus:outline-none focus:ring-2 focus:ring-orange-100"
                  placeholder="Min. 8 characters"
                />
                <button
                  type="button"
                  onClick={() => setShowCreatePassword((v) => !v)}
                  aria-label={showCreatePassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showCreatePassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
          </div>
          <p className="text-xs text-gray-500">
            New admins start with full access to every section. You can fine-tune permissions afterwards.
          </p>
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
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
            <tr>
              <th className="px-4 py-3">Admin</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Permissions</th>
              <th className="px-4 py-3">Created</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (
              <tr><td colSpan={5} className="px-4 py-10 text-center text-gray-500">Loading admin accounts…</td></tr>
            ) : admins.length === 0 ? (
              <tr><td colSpan={5} className="px-4 py-10 text-center text-gray-500">No admin accounts yet. Create one above.</td></tr>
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
                  <td className="px-4 py-3 text-gray-600">{summarizePermissions(admin.permissions)}</td>
                  <td className="px-4 py-3 text-gray-600">
                    {admin.created_at ? new Date(admin.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => openEdit(admin)}
                        className="inline-flex items-center gap-1 rounded p-2 text-gray-600 hover:bg-gray-100"
                        aria-label={`Edit ${admin.email}`}
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        onClick={() => setToDelete(admin)}
                        className="inline-flex items-center gap-1 rounded p-2 text-red-600 hover:bg-red-50"
                        aria-label={`Delete ${admin.email}`}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <Modal
        isOpen={!!editing}
        onClose={closeEdit}
        title={`Edit ${editing?.email ?? 'admin'}`}
        size="lg"
      >
        <div className="space-y-6">
          <div>
            <label className="block text-sm text-gray-700 mb-1.5">Full Name</label>
            <input
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[#E65100] focus:outline-none focus:ring-2 focus:ring-orange-100"
              placeholder="Jane Admin"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-700 mb-1.5">Reset password</label>
            <div className="flex items-start gap-2">
              <div className="relative flex-1">
                <input
                  type={showResetPassword ? 'text' : 'password'}
                  value={resetPassword}
                  onChange={(e) => setResetPassword(e.target.value)}
                  minLength={8}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 pr-10 text-sm focus:border-[#E65100] focus:outline-none focus:ring-2 focus:ring-orange-100"
                  placeholder="New password (min. 8 characters)"
                />
                <button
                  type="button"
                  onClick={() => setShowResetPassword((v) => !v)}
                  aria-label={showResetPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showResetPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              <button
                type="button"
                onClick={() => void handleUpdatePassword()}
                disabled={passwordSaving || !resetPassword}
                className="rounded-lg bg-[#E65100] px-4 py-2 text-sm font-medium text-white hover:bg-[#BF360C] transition-colors disabled:opacity-60"
              >
                {passwordSaving ? 'Updating…' : 'Update password'}
              </button>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#071A30]">Permissions</h3>
              <span className="text-xs text-gray-500">{summarizePermissions(editPermissions)}</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setEditPermissions(defaultPermissions())}
                className="rounded-lg border border-gray-300 px-3 py-1.5 text-xs text-gray-700 hover:bg-gray-50 transition-colors"
              >
                Select all
              </button>
              <button
                type="button"
                onClick={() => setEditPermissions(emptyPermissions())}
                className="rounded-lg border border-gray-300 px-3 py-1.5 text-xs text-gray-700 hover:bg-gray-50 transition-colors"
              >
                Clear all
              </button>
              <button
                type="button"
                onClick={() => setEditPermissions(null)}
                className="rounded-lg border border-gray-300 px-3 py-1.5 text-xs text-gray-700 hover:bg-gray-50 transition-colors"
              >
                Full access
              </button>
            </div>
            <div className="overflow-hidden rounded-lg border border-gray-200">
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                  <tr>
                    <th className="px-3 py-2">Section</th>
                    {PERMISSION_ACTIONS.map((action) => (
                      <th key={action} className="px-3 py-2 text-center capitalize">{action}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {ADMIN_FEATURES.map((feature) => (
                    <tr key={feature.key}>
                      <td className="px-3 py-2 text-gray-800">{feature.label}</td>
                      {PERMISSION_ACTIONS.map((action) => (
                        <td key={action} className="px-3 py-2 text-center">
                          <input
                            type="checkbox"
                            checked={Boolean(displayPermissions[feature.key]?.[action])}
                            onChange={(e) => togglePermission(feature.key, action, e.target.checked)}
                            aria-label={`${feature.label} ${action}`}
                            className="h-4 w-4 accent-[#E65100]"
                          />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={closeEdit}
              className="rounded-lg px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => void handleSaveEdit()}
              disabled={editSaving}
              className="rounded-lg bg-[#E65100] px-4 py-2 text-sm font-medium text-white hover:bg-[#BF360C] transition-colors disabled:opacity-60"
            >
              {editSaving ? 'Saving…' : 'Save changes'}
            </button>
          </div>
        </div>
      </Modal>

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
