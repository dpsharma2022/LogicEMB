'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft, AlertCircle, CheckCircle, Eye, EyeOff, Mail, Lock, Shield } from 'lucide-react'
import { login } from '@/lib/api/auth'
import { ApiError, apiRequest } from '@/lib/api-client'

type View = 'login' | 'forgot' | 'reset'

export default function AdminLoginPage() {
  const router = useRouter()
  const [view, setView] = useState<View>('login')
  const [formData, setFormData] = useState({ email: '', password: '' })
  const [otp, setOtp] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showResetPassword, setShowResetPassword] = useState(false)
  const [showResetConfirmPassword, setShowResetConfirmPassword] = useState(false)

  const resetMessages = () => {
    setError('')
    setNotice('')
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await login({ email: formData.email, password: formData.password })
      const user = res.data.user

      if (user.role !== 'admin' && user.role !== 'super_admin') {
        setError('Access denied. Admin privileges required.')
        return
      }

      // Store using main auth keys so admin layout can verify
      const expiry = Date.now() + 43200 * 60 * 1000 // 30 days
      localStorage.setItem('logicemb_token', res.data.access_token)
      localStorage.setItem('logicemb_user', JSON.stringify(user))
      localStorage.setItem('logicemb_token_expiry', String(expiry))

      router.push('/admin')
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        setError('Invalid email or password.')
      } else if (err instanceof ApiError) {
        setError(err.message)
      } else {
        setError('Something went wrong. Please try again.')
      }
    } finally {
      setLoading(false)
    }
  }

  // Admin reset never asks for an email — the server uses the configured admin mailbox.
  const handleSendResetOtp = async () => {
    resetMessages()
    setLoading(true)
    try {
      const res = await apiRequest<{ message: string }>('/auth/admin/forgot-password', { method: 'POST' })
      setNotice(res?.message || 'OTP sent to the registered admin email.')
      setView('reset')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send reset OTP. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault()
    resetMessages()
    if (otp.length !== 6) {
      setError('Please enter the 6-digit OTP.')
      return
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }
    setLoading(true)
    try {
      await apiRequest('/auth/admin/reset-password', {
        method: 'POST',
        body: JSON.stringify({ otp, new_password: newPassword }),
      })
      setNotice('Admin password reset successfully. You can now sign in.')
      setOtp('')
      setNewPassword('')
      setConfirmPassword('')
      setView('login')
      setFormData({ email: '', password: '' })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not reset the password. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-white flex">
      {/* Left branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-[#071A30] p-12 flex-col justify-between">
        <div className="flex items-center gap-3 text-white">
          <div className="w-9 h-9 bg-[#E65100] rounded-lg flex items-center justify-center font-bold text-lg">L</div>
          <span className="text-xl font-normal">LogicEMB</span>
        </div>

        <div className="space-y-6">
          <div className="w-14 h-14 bg-[#E65100]/20 rounded-2xl flex items-center justify-center">
            <Shield size={28} className="text-[#E65100]" />
          </div>
          <h1 className="text-4xl font-bold text-white leading-tight">Admin Control Panel</h1>
          <p className="text-gray-400 text-base leading-relaxed">
            Secure access for authorized administrators only. Manage courses, users, tutorials and platform content.
          </p>
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
            Secured with 256-bit encryption
          </div>
        </div>

        <p className="text-gray-600 text-xs">© {new Date().getFullYear()} LogicEMB. Authorized access only.</p>
      </div>

      {/* Right: form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          <button onClick={() => router.push('/')}
            className="flex items-center gap-2 text-gray-500 hover:text-gray-800 mb-10 transition-colors text-sm">
            <ArrowLeft size={15} /> Back to website
          </button>

          {/* LOGIN VIEW */}
          {view === 'login' && (
            <>
              <div className="mb-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-1">Admin Sign In</h2>
                <p className="text-gray-500 text-sm">Enter your admin credentials to continue</p>
              </div>

              {notice && (
                <div className="mb-5 flex items-start gap-3 p-3.5 bg-green-50 border border-green-100 rounded-xl">
                  <CheckCircle className="text-green-600 shrink-0 mt-0.5" size={16} />
                  <p className="text-sm text-green-700">{notice}</p>
                </div>
              )}

              {error && (
                <div className="mb-5 flex items-start gap-3 p-3.5 bg-red-50 border border-red-100 rounded-xl">
                  <AlertCircle className="text-red-500 shrink-0 mt-0.5" size={16} />
                  <p className="text-sm text-red-700">{error}</p>
                </div>
              )}

              <form onSubmit={handleLogin} className="space-y-5">
                <div>
                  <label className="block text-sm font-normal text-gray-700 mb-1.5">Email</label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                    <input type="email" value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-4 focus:ring-orange-50 focus:border-[#E65100] transition-all"
                      placeholder="admin@logicemb.com" required />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-sm font-normal text-gray-700">Password</label>
                    <button type="button" onClick={() => { resetMessages(); setView('forgot') }}
                      className="text-xs text-[#E65100] hover:text-[#BF360C] font-normal transition-colors">
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                    <input type={showPassword ? 'text' : 'password'} value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      className="w-full pl-10 pr-11 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-4 focus:ring-orange-50 focus:border-[#E65100] transition-all"
                      placeholder="Enter your password" required />
                    <button type="button" onClick={() => setShowPassword(!showPassword)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <button type="submit" disabled={loading}
                  className="w-full py-3.5 bg-gradient-to-r from-[#F4511E] via-[#E65100] to-[#BF360C] text-white font-bold rounded-xl shadow-md hover:shadow-lg hover:brightness-105 transition-all disabled:opacity-60 flex items-center justify-center gap-2 mt-2">
                  {loading ? (
                    <><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Signing in...</>
                  ) : (
                    <><Shield size={16} /> Sign In to Admin</>
                  )}
                </button>
              </form>
            </>
          )}

          {/* FORGOT PASSWORD VIEW — no email entry; OTP goes to the registered admin mailbox */}
          {view === 'forgot' && (
            <>
              <div className="mb-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-1">Reset Admin Password</h2>
                <p className="text-gray-500 text-sm">
                  For security, the reset OTP is always sent to the registered admin email. No email entry is required.
                </p>
              </div>

              {error && (
                <div className="mb-5 flex items-start gap-3 p-3.5 bg-red-50 border border-red-100 rounded-xl">
                  <AlertCircle className="text-red-500 shrink-0 mt-0.5" size={16} />
                  <p className="text-sm text-red-700">{error}</p>
                </div>
              )}

              <button onClick={() => void handleSendResetOtp()} disabled={loading}
                className="w-full py-3.5 bg-gradient-to-r from-[#F4511E] to-[#BF360C] text-white font-bold rounded-xl shadow-md hover:brightness-105 transition-all disabled:opacity-60 flex items-center justify-center gap-2">
                {loading ? <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Mail size={16} />}
                Send Reset OTP
              </button>

              <button onClick={() => { resetMessages(); setView('login') }}
                className="mt-6 flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 transition-colors">
                <ArrowLeft size={14} /> Back to Sign In
              </button>
            </>
          )}

          {/* RESET VIEW — OTP + new password on the same screen */}
          {view === 'reset' && (
            <>
              <div className="mb-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-1">Enter OTP &amp; New Password</h2>
                <p className="text-gray-500 text-sm">Paste the 6-digit OTP sent to the registered admin email.</p>
              </div>

              {notice && (
                <div className="mb-5 flex items-start gap-3 p-3.5 bg-green-50 border border-green-100 rounded-xl">
                  <CheckCircle className="text-green-600 shrink-0 mt-0.5" size={16} />
                  <p className="text-sm text-green-700">{notice}</p>
                </div>
              )}

              {error && (
                <div className="mb-5 flex items-start gap-3 p-3.5 bg-red-50 border border-red-100 rounded-xl">
                  <AlertCircle className="text-red-500 shrink-0 mt-0.5" size={16} />
                  <p className="text-sm text-red-700">{error}</p>
                </div>
              )}

              <form onSubmit={handleResetPassword} className="space-y-5">
                <div>
                  <label className="block text-sm font-normal text-gray-700 mb-1.5">OTP Code</label>
                  <input
                    type="text"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    className="w-full text-center text-2xl font-bold tracking-[0.4em] py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-orange-50 focus:border-[#E65100] transition-all"
                    placeholder="------"
                    maxLength={6}
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-normal text-gray-700 mb-1.5">New Password</label>
                  <div className="relative">
                    <input type={showResetPassword ? 'text' : 'password'} value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full px-4 py-3 pr-11 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-4 focus:ring-orange-50 focus:border-[#E65100] transition-all"
                      placeholder="Min. 8 characters" required minLength={8} />
                    <button type="button" onClick={() => setShowResetPassword(!showResetPassword)}
                      aria-label={showResetPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                      {showResetPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-normal text-gray-700 mb-1.5">Confirm Password</label>
                  <div className="relative">
                    <input type={showResetConfirmPassword ? 'text' : 'password'} value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full px-4 py-3 pr-11 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-4 focus:ring-orange-50 focus:border-[#E65100] transition-all"
                      placeholder="Confirm your new password" required minLength={8} />
                    <button type="button" onClick={() => setShowResetConfirmPassword(!showResetConfirmPassword)}
                      aria-label={showResetConfirmPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                      {showResetConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <button type="submit" disabled={loading}
                  className="w-full py-3.5 bg-gradient-to-r from-[#F4511E] via-[#E65100] to-[#BF360C] text-white font-bold rounded-xl shadow-md hover:brightness-105 transition-all disabled:opacity-60 flex items-center justify-center gap-2">
                  {loading ? <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Lock size={16} />}
                  Reset Password
                </button>
              </form>

              <button onClick={() => { resetMessages(); setView('forgot') }}
                className="mt-6 flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 transition-colors">
                <ArrowLeft size={14} /> Resend OTP
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
