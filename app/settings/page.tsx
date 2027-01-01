'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { User, Lock, Bell, Save, Eye, EyeOff, CheckCircle, AlertCircle } from 'lucide-react'
import { useAuth } from '@/lib/contexts/auth-context'
import { useRequireAuth } from '@/lib/hooks/useRequireAuth'
import { apiRequest, ApiError, BASE_URL } from '@/lib/api-client'

type Tab = 'profile' | 'security' | 'notifications'

interface Toast { type: 'success' | 'error'; message: string }

function getInitials(name?: string) {
  return (name || 'User').trim().split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase()
}

export default function SettingsPage() {
  const { user, token, signOut } = useAuth()
  const { isLoading } = useRequireAuth('/settings')
  const router = useRouter()
  const [tab, setTab] = useState<Tab>('profile')
  const [toast, setToast] = useState<Toast | null>(null)

  // Profile form
  const [name, setName] = useState('')
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null)
  const [uploadingAvatar, setUploadingAvatar] = useState(false)
  const [savingProfile, setSavingProfile] = useState(false)

  // Security form
  const [passwords, setPasswords] = useState({ current: '', newPass: '', confirm: '' })
  const [showPw, setShowPw] = useState({ current: false, new: false, confirm: false })
  const [savingSecurity, setSavingSecurity] = useState(false)

  // Notifications
  const [notifs, setNotifs] = useState({
    newCourses: true, weeklyDigest: true, promotions: false, accountAlerts: true,
  })

  useEffect(() => {
    if (user) {
      setName(user.full_name)
      setAvatarUrl(user.avatar_url ?? null)
    }
  }, [user])

  const showToast = (type: 'success' | 'error', message: string) => {
    setToast({ type, message })
    setTimeout(() => setToast(null), 3500)
  }

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return
    setSavingProfile(true)
    try {
      // API call when endpoint is ready
      await new Promise((r) => setTimeout(r, 800))
      showToast('success', 'Profile updated successfully.')
    } catch {
      showToast('error', 'Failed to update profile.')
    } finally { setSavingProfile(false) }
  }

  const handleAvatarUpload = async (file: File | undefined) => {
    if (!file || !token) return
    setUploadingAvatar(true)
    try {
      const body = new FormData()
      body.append('file', file)
      const response = await fetch(`${BASE_URL}/users/profile/avatar`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` },
        body,
      })
      const result = await response.json().catch(() => null)
      if (!response.ok) {
        throw new ApiError(response.status, result?.detail || result?.message || 'Upload failed')
      }
      const url: string | undefined = result?.data?.avatar_url
      if (!url) throw new ApiError(response.status, 'The server did not return an avatar URL.')
      setAvatarUrl(url)
      try {
        const raw = localStorage.getItem('logicemb_user')
        if (raw) {
          const parsed = JSON.parse(raw)
          localStorage.setItem('logicemb_user', JSON.stringify({ ...parsed, avatar_url: url }))
        }
      } catch {
        // non-fatal: keep the in-memory avatar even if persistence fails
      }
      showToast('success', 'Profile photo updated.')
    } catch (err) {
      showToast('error', err instanceof ApiError ? err.message : 'Failed to update profile photo.')
    } finally {
      setUploadingAvatar(false)
    }
  }

  const handleSaveSecurity = async (e: React.FormEvent) => {
    e.preventDefault()
    if (passwords.newPass !== passwords.confirm) { showToast('error', 'New passwords do not match.'); return }
    if (passwords.newPass.length < 8) { showToast('error', 'Password must be at least 8 characters.'); return }
    setSavingSecurity(true)
    try {
      await apiRequest('/auth/change-password', {
        method: 'POST',
        token: token ?? undefined,
        body: JSON.stringify({ current_password: passwords.current, new_password: passwords.newPass }),
      })
      showToast('success', 'Password changed successfully.')
      setPasswords({ current: '', newPass: '', confirm: '' })
    } catch (err) {
      if (err instanceof ApiError) showToast('error', err.message)
      else showToast('error', 'Failed to change password.')
    } finally { setSavingSecurity(false) }
  }

  if (isLoading) return (
    <div className="min-h-screen bg-[#F5F7FA] flex items-center justify-center">
      <div className="w-8 h-8 border-4 border-[#E65100] border-t-transparent rounded-full animate-spin" />
    </div>
  )
  if (!user || !token) return null

  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: 'profile', label: 'Profile', icon: <User size={16} /> },
    { id: 'security', label: 'Security', icon: <Lock size={16} /> },
    { id: 'notifications', label: 'Notifications', icon: <Bell size={16} /> },
  ]

  return (
    <div className="min-h-screen bg-[#F5F7FA] py-10 px-4">
      <div className="max-w-[960px] mx-auto space-y-6">

        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-[#071A30]">Settings</h1>
          <p className="text-sm text-gray-500 mt-1">Manage your account preferences</p>
        </div>

        {/* Toast */}
        {toast && (
          <div className={`flex items-center gap-3 p-4 rounded-xl border ${toast.type === 'success' ? 'bg-green-50 border-green-100 text-green-700' : 'bg-red-50 border-red-100 text-red-700'}`}>
            {toast.type === 'success' ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
            <p className="text-sm font-normal">{toast.message}</p>
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-6 sm:gap-8">
          {/* Sidebar tabs */}
          <div className="sm:w-60 shrink-0">
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-2">
              {tabs.map((t) => (
                <button key={t.id} onClick={() => setTab(t.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-normal transition-all ${tab === t.id ? 'bg-orange-50 text-[#E65100]' : 'text-gray-600 hover:bg-gray-50'}`}>
                  {t.icon} {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Content */}
          <div className="flex-1">
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="h-1 bg-gradient-to-r from-[#F4511E] to-[#BF360C]" />

              {/* Profile Tab */}
              {tab === 'profile' && (
                <form onSubmit={handleSaveProfile} className="p-6 space-y-5">
                  <h2 className="text-base font-bold text-[#071A30]">Profile Information</h2>
                  <div className="flex items-center gap-4">
                    {avatarUrl ? (
                      <img src={avatarUrl} alt="Profile photo" className="h-16 w-16 rounded-full object-cover ring-1 ring-[#F4D8C5]" />
                    ) : (
                      <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[#FFF3E8] text-xl font-normal text-[#C84A12] ring-1 ring-[#F4D8C5]">
                        {getInitials(user.full_name)}
                      </div>
                    )}
                    <div>
                      <label className={`inline-flex cursor-pointer items-center rounded-xl border border-gray-200 px-4 py-2 text-sm font-normal text-[#E65100] transition-all hover:bg-orange-50 ${uploadingAvatar ? 'opacity-60 cursor-not-allowed' : ''}`}>
                        {uploadingAvatar ? 'Uploading…' : 'Upload photo'}
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp,image/gif"
                          disabled={uploadingAvatar}
                          onChange={(e) => { void handleAvatarUpload(e.target.files?.[0]); e.target.value = '' }}
                          className="hidden"
                        />
                      </label>
                      <p className="text-xs text-gray-400 mt-1.5">JPG, PNG, WebP or GIF · up to 5 MB</p>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-normal text-gray-700 mb-1.5">Full Name</label>
                    <input type="text" value={name} onChange={(e) => setName(e.target.value)}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-4 focus:ring-orange-50 focus:border-[#E65100] transition-all"
                      placeholder="Your full name" required />
                  </div>
                  <div>
                    <label className="block text-sm font-normal text-gray-700 mb-1.5">Email Address</label>
                    <input type="email" value={user.email} disabled
                      className="w-full px-4 py-3 border border-gray-100 rounded-xl text-sm bg-gray-50 text-gray-400 cursor-not-allowed" />
                    <p className="text-xs text-gray-400 mt-1">Email cannot be changed. Contact support if needed.</p>
                  </div>
                  <button type="submit" disabled={savingProfile}
                    className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-[#F4511E] to-[#BF360C] text-white text-sm font-normal rounded-xl hover:brightness-105 transition-all disabled:opacity-60">
                    {savingProfile ? <span className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" /> : <Save size={15} />}
                    Save Changes
                  </button>
                </form>
              )}

              {/* Security Tab */}
              {tab === 'security' && (
                <form onSubmit={handleSaveSecurity} className="p-6 space-y-5">
                  <h2 className="text-base font-bold text-[#071A30]">Change Password</h2>
                  {(['current', 'newPass', 'confirm'] as const).map((field) => {
                    const labels = { current: 'Current Password', newPass: 'New Password', confirm: 'Confirm New Password' }
                    const placeholders = { current: 'Enter current password', newPass: 'Min. 8 characters', confirm: 'Confirm new password' }
                    return (
                      <div key={field}>
                        <label className="block text-sm font-normal text-gray-700 mb-1.5">{labels[field]}</label>
                        <div className="relative">
                          <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={15} />
                          <input
                            type={showPw[field === 'newPass' ? 'new' : field] ? 'text' : 'password'}
                            value={passwords[field]}
                            onChange={(e) => setPasswords({ ...passwords, [field]: e.target.value })}
                            className="w-full pl-10 pr-11 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-4 focus:ring-orange-50 focus:border-[#E65100] transition-all"
                            placeholder={placeholders[field]} required />
                          <button type="button"
                            onClick={() => {
                              const k = field === 'newPass' ? 'new' : field as 'current' | 'confirm'
                              setShowPw({ ...showPw, [k]: !showPw[k] })
                            }}
                            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                            {showPw[field === 'newPass' ? 'new' : field as 'current' | 'confirm'] ? <EyeOff size={15} /> : <Eye size={15} />}
                          </button>
                        </div>
                      </div>
                    )
                  })}
                  <button type="submit" disabled={savingSecurity}
                    className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-[#F4511E] to-[#BF360C] text-white text-sm font-normal rounded-xl hover:brightness-105 transition-all disabled:opacity-60">
                    {savingSecurity ? <span className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" /> : <Lock size={15} />}
                    Update Password
                  </button>
                </form>
              )}

              {/* Notifications Tab */}
              {tab === 'notifications' && (
                <div className="p-6 space-y-5">
                  <h2 className="text-base font-bold text-[#071A30]">Email Notifications</h2>
                  <div className="space-y-1">
                    {[
                      { key: 'newCourses', label: 'New Courses', desc: 'Get notified when new courses are added' },
                      { key: 'weeklyDigest', label: 'Weekly Digest', desc: 'Weekly summary of tutorials and updates' },
                      { key: 'promotions', label: 'Promotions & Offers', desc: 'Discounts and special offers on courses' },
                      { key: 'accountAlerts', label: 'Account Alerts', desc: 'Security alerts and account activity' },
                    ].map((item) => (
                      <div key={item.key} className="flex items-center justify-between p-4 rounded-xl hover:bg-gray-50 transition-colors">
                        <div>
                          <p className="text-sm font-normal text-[#071A30]">{item.label}</p>
                          <p className="text-xs text-gray-400 mt-0.5">{item.desc}</p>
                        </div>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={notifs[item.key as keyof typeof notifs]}
                          aria-label={item.label}
                          onClick={() => setNotifs({ ...notifs, [item.key]: !notifs[item.key as keyof typeof notifs] })}
                          className={`relative inline-flex h-6 w-11 shrink-0 overflow-hidden rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E65100] focus-visible:ring-offset-2 ${notifs[item.key as keyof typeof notifs] ? 'bg-[#E65100]' : 'bg-gray-200'}`}>
                          <span className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow transition-[left] duration-200 ${notifs[item.key as keyof typeof notifs] ? 'left-6' : 'left-1'}`} />
                        </button>
                      </div>
                    ))}
                  </div>
                  <button onClick={() => showToast('success', 'Notification preferences saved.')}
                    className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-[#F4511E] to-[#BF360C] text-white text-sm font-normal rounded-xl hover:brightness-105 transition-all">
                    <Save size={15} /> Save Preferences
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
