'use client'

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { Mail, ArrowLeft, Shield } from 'lucide-react'
import { apiRequest } from '@/lib/api-client'
import { ApiError } from '@/lib/api-client'

type Step = 'email' | 'sent'

export default function ForgotPasswordPage() {
  const [step, setStep] = useState<Step>('email')
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      await apiRequest('/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email }),
      })
      setStep('sent')
    } catch (err) {
      if (err instanceof ApiError) setError(err.message)
      else setError('Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F9F9F9] to-[#FFFFFF] flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-block">
            <Image src="/only logo.png" alt="LogicEMB" width={80} height={80} className="mx-auto mb-4" />
          </Link>
          <h1 className="text-3xl font-bold text-[#071A30] mb-2">Forgot Password?</h1>
          <p className="text-gray-600">No worries, we'll send you a reset OTP</p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl border border-gray-200 p-8">
          {step === 'email' ? (
            <>
              <form onSubmit={handleSubmit} className="space-y-6">
                {error && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                    <p className="text-sm text-red-800">{error}</p>
                  </div>
                )}

                <div>
                  <label htmlFor="email" className="block text-sm font-semibold text-gray-700 mb-2">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                    <input
                      type="email"
                      id="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full pl-11 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#E65100] focus:border-transparent"
                      placeholder="your.email@example.com"
                      required
                    />
                  </div>
                  <p className="mt-2 text-xs text-gray-500">
                    Enter the email address associated with your account
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 bg-gradient-to-r from-[#F4511E] via-[#E65100] to-[#BF360C] text-white font-semibold rounded-lg shadow-lg hover:shadow-xl hover:brightness-105 transition-all disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {loading ? 'Sending OTP...' : 'Send Reset OTP'}
                </button>
              </form>

              <Link
                href="/login"
                className="mt-6 flex items-center justify-center gap-2 text-sm font-medium text-gray-600 hover:text-[#E65100] transition-colors"
              >
                <ArrowLeft size={16} />
                Back to Login
              </Link>
            </>
          ) : (
            /* OTP Sent */
            <div className="text-center py-2">
              <div className="w-16 h-16 bg-orange-50 border-2 border-orange-200 rounded-full flex items-center justify-center mx-auto mb-4">
                <Shield className="text-[#E65100]" size={32} />
              </div>
              <h2 className="text-xl font-bold text-[#071A30] mb-2">OTP Sent!</h2>
              <p className="text-gray-600 mb-2">
                We've sent a 6-digit OTP to
              </p>
              <p className="font-semibold text-[#071A30] mb-6">{email}</p>

              <Link
                href={`/reset-password?email=${encodeURIComponent(email)}`}
                className="block w-full py-3 bg-gradient-to-r from-[#F4511E] via-[#E65100] to-[#BF360C] text-white font-semibold rounded-lg shadow-lg hover:shadow-xl hover:brightness-105 transition-all text-center"
              >
                Enter OTP & Reset Password
              </Link>

              <div className="mt-4 text-sm text-gray-600">
                <p>Didn&apos;t receive it? Check your spam folder or{' '}
                  <button
                    onClick={() => setStep('email')}
                    className="text-[#E65100] font-medium hover:text-[#BF360C]"
                  >
                    try again
                  </button>
                </p>
              </div>

              <Link
                href="/login"
                className="mt-4 flex items-center justify-center gap-2 text-sm font-medium text-gray-600 hover:text-[#E65100] transition-colors"
              >
                <ArrowLeft size={16} />
                Back to Login
              </Link>
            </div>
          )}
        </div>

        <div className="mt-6 text-center">
          <p className="text-sm text-gray-600">
            Need help?{' '}
            <Link href="/contact" className="font-medium text-[#E65100] hover:text-[#BF360C] transition-colors">
              Contact Support
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
