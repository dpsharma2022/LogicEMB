'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { useAuth } from '@/lib/contexts/auth-context'

/**
 * Waits for BOTH useAuth and NextAuth session to finish loading,
 * then redirects to login only if truly not authenticated.
 * Returns { user, token, isLoading } where isLoading covers both systems.
 */
export function useRequireAuth(redirectTo?: string) {
  const { user, token, isLoading } = useAuth()
  const { status: sessionStatus } = useSession()
  const router = useRouter()

  const authLoading = isLoading || sessionStatus === 'loading'
  const isAuthenticated = !!user || sessionStatus === 'authenticated'

  useEffect(() => {
    if (authLoading) return
    if (!isAuthenticated) {
      const path = redirectTo ?? (typeof window !== 'undefined' ? window.location.pathname : '/')
      router.push(`/login?redirect=${encodeURIComponent(path)}`)
    }
  }, [authLoading, isAuthenticated, router, redirectTo])

  return { user, token, isLoading: authLoading, isAuthenticated }
}
