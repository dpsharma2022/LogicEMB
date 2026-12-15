'use client'

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter, useSearchParams } from 'next/navigation'
import { Mail, Lock, Eye, EyeOff, User, Github, Shield } from 'lucide-react'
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
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  })
  const [otp, setOtp] = useState('')
  const [loading, setLoading] = useState(false)
  const [resendLoading, setResendLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [resendTimer, setResendTimer] = useState(0)

  const startResendTimer = () => {
    setResendTimer(60)
    const interval = setInterval(() => {
      setResendTimer((prev) => {
        if (prev <= 1) { clearInterval(interval); return 0 }
        return prev - 1
      })
    }, 1000)
  }

  // Step 1 — Send OTP
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setLoading(true)
    try {
      await apiRequest('/users/register', {
        method: 'POST',
        body: JSON.stringify({
          full_name: formData.name,
          email: formData.email,
          password: formData.password,
        }),
      })
      setStep('otp')
      startResendTimer()
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.status === 409) setError('This email is already registered.')
        else setError(err.message)
      } else {
        setError('Something went wrong. Please try again.')
      }
    } finally {
      setLoading(false)
    }
  }

  // Step 2 — Verify OTP & create account
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (otp.length !== 6) {
      setError('Please enter the 6-digit OTP.')
      return
    }

    setLoading(true)
    try {
      const res = await apiRequest<{success: boolean; data: {access_token: string; token_type: string; user: {id: number; full_name: string; email: string}}}>('/users/verify-otp', {
        method: 'POST',
        body: JSON.stringify({
          email: formData.email,
          otp,
          full_name: formData.name,
          password: formData.password,
        }),
      })

      // Use token from verify-otp response directly — no separate login call
      signIn(res.data.access_token, res.data.user)

      const redirect = searchParams.get('redirect')
      router.push(redirect || '/')
    } catch (err) {
      if (err instanceof ApiError) setError(err.message)
      else setError('Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  // Resend OTP
  const handleResend = async () => {
    setResendLoading(true)
    setError(null)
    try {
      await apiRequest('/users/resend-otp', {
        method: 'POST',
        body: JSON.stringify({ email: formData.email, purpose: 'signup' }),
      })
      startResendTimer()
    } catch (err) {
      if (err instanceof ApiError) setError(err.message)
      else setError('Failed to resend OTP.')
    } finally {
      setResendLoading(false)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F9F9F9] to-[#FFFFFF] flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-block">
            <Image src="/only logo.png" alt="LogicEMB" width={80} height={80} className="mx-auto mb-4" />
          </Link>
          <h1 className="text-3xl font-bold text-[#071A30] mb-2">
            {step === 'register' ? 'Create Account' : 'Verify Your Email'}
          </h1>
          <p className="text-gray-600">
            {step === 'register'
              ? 'Join thousands of learners worldwide'
              : `We sent a 6-digit OTP to ${formData.email}`}
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl border border-gray-200 p-8">
          {/* ── STEP 1: Register Form ── */}
          {step === 'register' && (
            <form onSubmit={handleRegister} className="space-y-5">
              {error && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-sm text-red-800">{error}</p>
                </div>
              )}

              {/* Full Name */}
              <div>
                <label htmlFor="name" className="block text-sm font-semibold text-gray-700 mb-2">Full Name</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                  <input type="text" id="name" name="name" value={formData.name} onChange={handleChange}
                    className="w-full pl-11 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#E65100] focus:border-transparent"
                    placeholder="John Doe" required />
                </div>
              </div>

              {/* Email */}
              <div>
                <label htmlFor="email" className="block text-sm font-semibold text-gray-700 mb-2">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                  <input type="email" id="email" name="email" value={formData.email} onChange={handleChange}
                    className="w-full pl-11 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#E65100] focus:border-transparent"
                    placeholder="your.email@example.com" required />
                </div>
              </div>

              {/* Password */}
              <div>
                <label htmlFor="password" className="block text-sm font-semibold text-gray-700 mb-2">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                  <input type={showPassword ? 'text' : 'password'} id="password" name="password"
                    value={formData.password} onChange={handleChange}
                    className="w-full pl-11 pr-11 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#E65100] focus:border-transparent"
                    placeholder="Min. 8 characters" required />
                  <button type="button" onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
              </div>

              {/* Confirm Password */}
              <div>
                <label htmlFor="confirmPassword" className="block text-sm font-semibold text-gray-700 mb-2">Confirm Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                  <input type={showConfirmPassword ? 'text' : 'password'} id="confirmPassword" name="confirmPassword"
                    value={formData.confirmPassword} onChange={handleChange}
                    className="w-full pl-11 pr-11 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#E65100] focus:border-transparent"
                    placeholder="Confirm your password" required />
                  <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                    {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
              </div>

              {/* Terms */}
              <div className="flex items-start">
                <input type="checkbox" id="terms"
                  className="w-4 h-4 mt-1 text-[#E65100] border-gray-300 rounded focus:ring-[#E65100]" required />
                <label htmlFor="terms" className="ml-2 text-sm text-gray-600">
                  I agree to the{' '}
                  <Link href="/terms" className="text-[#E65100] hover:text-[#BF360C] font-medium">Terms of Service</Link>
                  {' '}and{' '}
                  <Link href="/privacy" className="text-[#E65100] hover:text-[#BF360C] font-medium">Privacy Policy</Link>
                </label>
              </div>

              <button type="submit" disabled={loading}
                className="w-full py-3 bg-gradient-to-r from-[#F4511E] via-[#E65100] to-[#BF360C] text-white font-semibold rounded-lg shadow-lg hover:shadow-xl hover:brightness-105 transition-all disabled:opacity-60 disabled:cursor-not-allowed">
                {loading ? 'Sending OTP...' : 'Send Verification OTP'}
              </button>
            </form>
          )}

          {/* ── STEP 2: OTP Verification ── */}
          {step === 'otp' && (
            <form onSubmit={handleVerifyOtp} className="space-y-6">
              {error && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-sm text-red-800">{error}</p>
                </div>
              )}

              {/* Info box */}
              <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 flex gap-3">
                <Shield className="text-[#E65100] shrink-0 mt-0.5" size={20} />
                <div>
                  <p className="text-sm font-semibold text-[#071A30]">Check your inbox</p>
                  <p className="text-xs text-gray-600 mt-0.5">
                    We sent a 6-digit OTP to <span className="font-medium">{formData.email}</span>. It expires in 10 minutes.
                  </p>
                </div>
              </div>

              {/* OTP Input */}
              <div>
                <label htmlFor="otp" className="block text-sm font-semibold text-gray-700 mb-2">Enter OTP</label>
                <input
                  type="text"
                  id="otp"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  className="w-full text-center text-3xl font-bold tracking-[0.5em] py-4 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#E65100] focus:border-transparent"
                  placeholder="------"
                  maxLength={6}
                  required
                />
              </div>

              <button type="submit" disabled={loading || otp.length !== 6}
                className="w-full py-3 bg-gradient-to-r from-[#F4511E] via-[#E65100] to-[#BF360C] text-white font-semibold rounded-lg shadow-lg hover:shadow-xl hover:brightness-105 transition-all disabled:opacity-60 disabled:cursor-not-allowed">
                {loading ? 'Verifying...' : 'Verify & Create Account'}
              </button>

              {/* Resend */}
              <div className="text-center">
                <p className="text-sm text-gray-600 mb-2">Didn&apos;t receive the OTP?</p>
                {resendTimer > 0 ? (
                  <p className="text-sm text-gray-400">Resend in <span className="font-semibold text-[#E65100]">{resendTimer}s</span></p>
                ) : (
                  <button type="button" onClick={handleResend} disabled={resendLoading}
                    className="text-sm font-semibold text-[#E65100] hover:text-[#BF360C] transition-colors disabled:opacity-50">
                    {resendLoading ? 'Sending...' : 'Resend OTP'}
                  </button>
                )}
              </div>

              {/* Go back */}
              <button type="button" onClick={() => { setStep('register'); setOtp(''); setError(null) }}
                className="w-full text-sm text-gray-500 hover:text-gray-700 transition-colors">
                ← Change email address
              </button>
            </form>
          )}

          {/* Social signup — only on step 1 */}
          {step === 'register' && (
            <>
              <div className="relative my-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-300"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-4 bg-white text-gray-500">Or sign up with</span>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <button type="button" className="flex items-center justify-center gap-2 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                  <svg className="w-5 h-5" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                  </svg>
                  <span className="text-sm font-medium text-gray-700">Google</span>
                </button>
                <button type="button" className="flex items-center justify-center gap-2 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                  <Github className="text-gray-700" size={20} />
                  <span className="text-sm font-medium text-gray-700">GitHub</span>
                </button>
              </div>
            </>
          )}

          <p className="mt-6 text-center text-sm text-gray-600">
            Already have an account?{' '}
            <Link href="/login" className="font-semibold text-[#E65100] hover:text-[#BF360C] transition-colors">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
