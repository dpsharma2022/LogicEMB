'use client'

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter, useSearchParams } from 'next/navigation'
import { Mail, Lock, Eye, EyeOff, User, ArrowLeft, CheckCircle2 } from 'lucide-react'
import { signIn as nextAuthSignIn } from 'next-auth/react'
import { ApiError } from '@/lib/api-client'
import { useAuth } from '@/lib/contexts/auth-context'
import { apiRequest } from '@/lib/api-client'

type Step = 'register' | 'otp'

export default function SignUpPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { signIn } = useAuth()

  const [step, setStep] = useState<Step>('register')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [formData, setFormData] = useState({ name: '', email: '', password: '', confirmPassword: '' })
  const [otp, setOtp] = useState('')
  const [loading, setLoading] = useState(false)
  const [resendLoading, setResendLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [resendTimer, setResendTimer] = useState(0)
  const [resendSuccess, setResendSuccess] = useState(false)

  const startResendTimer = () => {
    setResendTimer(60)
    const interval = setInterval(() => {
      setResendTimer((prev) => { if (prev <= 1) { clearInterval(interval); return 0 } return prev - 1 })
    }, 1000)
  }

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    if (formData.password !== formData.confirmPassword) { setError('Passwords do not match.'); return }
    setLoading(true)
    try {
      await apiRequest('/users/register', {
        method: 'POST',
        body: JSON.stringify({ full_name: formData.name, email: formData.email, password: formData.password }),
      })
      setStep('otp')
      startResendTimer()
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.status === 409 ? 'This email is already registered.' : err.message)
      } else setError('Something went wrong. Please try again.')
    } finally { setLoading(false) }
  }

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    if (otp.length !== 6) { setError('Please enter the 6-digit OTP.'); return }
    setLoading(true)
    try {
      const res = await apiRequest<{ success: boolean; data: { access_token: string; token_type: string; user: { id: number; full_name: string; email: string } } }>('/users/verify-otp', {
        method: 'POST',
        body: JSON.stringify({ email: formData.email, otp, full_name: formData.name, password: formData.password }),
      })
      signIn(res.data.access_token, res.data.user)
      router.push(searchParams.get('redirect') || '/')
    } catch (err) {
      if (err instanceof ApiError) setError(err.message)
      else setError('Something went wrong. Please try again.')
    } finally { setLoading(false) }
  }

  const handleResend = async () => {
    setResendLoading(true)
    setError(null)
    setResendSuccess(false)
    try {
      await apiRequest('/users/resend-otp', {
        method: 'POST',
        body: JSON.stringify({ email: formData.email, purpose: 'signup' }),
      })
      startResendTimer()
      setResendSuccess(true)
      setTimeout(() => setResendSuccess(false), 3000)
    } catch (err) {
      if (err instanceof ApiError) setError(err.message)
      else setError('Failed to resend OTP.')
    } finally { setResendLoading(false) }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, [e.target.name]: e.target.value })

  // ─── OTP STEP ─────────────────────────────────────────────────────────────
  if (step === 'otp') {
    return (
      <div className="min-h-screen bg-[#F5F7FA] flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">

          {/* Card */}
          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">

            {/* Top accent bar */}
            <div className="h-1 w-full bg-gradient-to-r from-[#F4511E] via-[#E65100] to-[#BF360C]" />

            <div className="px-8 py-10">
              {/* Icon + heading */}
              <div className="text-center mb-8">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-orange-50 border-2 border-orange-100 mb-5">
                  <Mail className="text-[#E65100]" size={28} />
                </div>
                <h1 className="text-2xl font-bold text-[#071A30] mb-2">Check your inbox</h1>
                <p className="text-gray-500 text-sm leading-relaxed">
                  We&apos;ve sent a 6-digit verification code to
                </p>
                <p className="text-[#071A30] font-normal text-sm mt-1 bg-orange-50 inline-block px-3 py-1 rounded-full border border-orange-100">
                  {formData.email}
                </p>
              </div>

              {/* Error */}
              {error && (
                <div className="mb-5 flex items-start gap-3 p-3.5 bg-red-50 border border-red-100 rounded-xl">
                  <div className="w-5 h-5 rounded-full bg-red-500 flex items-center justify-center shrink-0 mt-0.5">
                    <span className="text-white text-xs font-bold">!</span>
                  </div>
                  <p className="text-sm text-red-700">{error}</p>
                </div>
              )}

              {/* Resend success */}
              {resendSuccess && (
                <div className="mb-5 flex items-center gap-3 p-3.5 bg-green-50 border border-green-100 rounded-xl">
                  <CheckCircle2 className="text-green-600 shrink-0" size={18} />
                  <p className="text-sm text-green-700">New OTP sent successfully!</p>
                </div>
              )}

              <form onSubmit={handleVerifyOtp} className="space-y-6">
                {/* OTP Input */}
                <div>
                  <label className="block text-sm font-normal text-gray-700 mb-3">
                    Verification Code
                  </label>
                  <input
                    type="text"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    className="w-full text-center text-3xl font-bold tracking-[0.6em] py-4 px-4 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-[#E65100] focus:ring-4 focus:ring-orange-50 transition-all placeholder:text-gray-200 placeholder:tracking-[0.6em]"
                    placeholder="000000"
                    maxLength={6}
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    autoFocus
                    required
                  />
                  <div className="flex items-center justify-between mt-2">
                    <p className="text-xs text-gray-400">Code expires in 10 minutes</p>
                    <p className="text-xs text-gray-400">{otp.length}/6 digits</p>
                  </div>
                </div>

                {/* Verify Button */}
                <button
                  type="submit"
                  disabled={loading || otp.length !== 6}
                  className="w-full py-3.5 bg-gradient-to-r from-[#F4511E] via-[#E65100] to-[#BF360C] text-white font-normal rounded-xl shadow-md hover:shadow-lg hover:brightness-105 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                      </svg>
                      Verifying...
                    </>
                  ) : 'Verify & Create Account'}
                </button>
              </form>

              {/* Resend + Back */}
              <div className="mt-6 flex flex-col items-center gap-4">
                <div className="text-center">
                  <p className="text-sm text-gray-500 mb-2">Didn&apos;t receive the code?</p>
                  {resendTimer > 0 ? (
                    <p className="text-sm text-gray-400">
                      Resend available in <span className="font-normal text-[#E65100]">{resendTimer}s</span>
                    </p>
                  ) : (
                    <button onClick={handleResend} disabled={resendLoading}
                      className="text-sm font-normal text-[#E65100] hover:text-[#BF360C] transition-colors disabled:opacity-50 underline underline-offset-2">
                      {resendLoading ? 'Sending...' : 'Resend Code'}
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => { setStep('register'); setOtp(''); setError(null) }}
                  className="flex items-center gap-1.5 text-sm text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <ArrowLeft size={14} />
                  Change email address
                </button>
              </div>
            </div>

            {/* Bottom tip */}
            <div className="px-8 py-4 bg-gray-50 border-t border-gray-100">
              <p className="text-xs text-gray-400 text-center">
                Check your spam folder if you don&apos;t see the email in your inbox.
              </p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // ─── REGISTER STEP ────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-[#F5F7FA] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">

        <div className="text-center mb-8">
          <Link href="/">
            <Image src="/only logo.png" alt="LogicEMB" width={64} height={64} className="mx-auto mb-4" />
          </Link>
          <h1 className="text-2xl font-bold text-[#071A30]">Create your account</h1>
          <p className="text-gray-500 text-sm mt-1">Join thousands of learners worldwide</p>
        </div>

        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
          <div className="h-1 w-full bg-gradient-to-r from-[#F4511E] via-[#E65100] to-[#BF360C]" />

          <div className="px-8 py-8">
            <form onSubmit={handleRegister} className="space-y-5">
              {error && (
                <div className="flex items-start gap-3 p-3.5 bg-red-50 border border-red-100 rounded-xl">
                  <div className="w-5 h-5 rounded-full bg-red-500 flex items-center justify-center shrink-0 mt-0.5">
                    <span className="text-white text-xs font-bold">!</span>
                  </div>
                  <p className="text-sm text-red-700">{error}</p>
                </div>
              )}

              <div>
                <label className="block text-sm font-normal text-gray-700 mb-1.5">Full Name</label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                  <input type="text" name="name" value={formData.name} onChange={handleChange}
                    className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#E65100] focus:ring-4 focus:ring-orange-50 transition-all"
                    placeholder="Dinesh Sharma" required />
                </div>
              </div>

              <div>
                <label className="block text-sm font-normal text-gray-700 mb-1.5">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                  <input type="email" name="email" value={formData.email} onChange={handleChange}
                    className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#E65100] focus:ring-4 focus:ring-orange-50 transition-all"
                    placeholder="you@example.com" required />
                </div>
              </div>

              <div>
                <label className="block text-sm font-normal text-gray-700 mb-1.5">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                  <input type={showPassword ? 'text' : 'password'} name="password" value={formData.password} onChange={handleChange}
                    className="w-full pl-10 pr-11 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#E65100] focus:ring-4 focus:ring-orange-50 transition-all"
                    placeholder="Min. 8 characters" required />
                  <button type="button" onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-normal text-gray-700 mb-1.5">Confirm Password</label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                  <input type={showConfirmPassword ? 'text' : 'password'} name="confirmPassword" value={formData.confirmPassword} onChange={handleChange}
                    className="w-full pl-10 pr-11 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#E65100] focus:ring-4 focus:ring-orange-50 transition-all"
                    placeholder="Confirm your password" required />
                  <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                    {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div className="flex items-start gap-2.5 pt-1">
                <input type="checkbox" id="terms"
                  className="w-4 h-4 mt-0.5 accent-[#E65100] rounded" required />
                <label htmlFor="terms" className="text-sm text-gray-600 leading-relaxed">
                  I agree to the{' '}
                  <Link href="/terms" className="text-[#E65100] font-normal hover:underline">Terms of Service</Link>
                  {' '}and{' '}
                  <Link href="/privacy" className="text-[#E65100] font-normal hover:underline">Privacy Policy</Link>
                </label>
              </div>

              <button type="submit" disabled={loading}
                className="w-full py-3.5 bg-gradient-to-r from-[#F4511E] via-[#E65100] to-[#BF360C] text-white font-normal rounded-xl shadow-md hover:shadow-lg hover:brightness-105 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-2">
                {loading ? (
                  <>
                    <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                    </svg>
                    Sending OTP...
                  </>
                ) : 'Continue with Email'}
              </button>
            </form>

            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-100" />
              </div>
              <div className="relative flex justify-center">
                <span className="px-3 bg-white text-xs text-gray-400">or sign up with</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button type="button"
                onClick={() => nextAuthSignIn('google', { callbackUrl: `/login?redirect=${encodeURIComponent(searchParams.get('redirect') || '/')}` })}
                className="flex items-center justify-center gap-2 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-700 hover:bg-gray-50 hover:border-gray-300 transition-all">
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                </svg>
                Google
              </button>
              <button type="button" disabled
                className="flex items-center justify-center gap-2 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-400 cursor-not-allowed opacity-50">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
                </svg>
                GitHub
              </button>
            </div>
          </div>

          <div className="px-8 py-4 bg-gray-50 border-t border-gray-100 text-center">
            <p className="text-sm text-gray-500">
              Already have an account?{' '}
              <Link href="/login" className="text-[#E65100] font-normal hover:underline">Sign in</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
