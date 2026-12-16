'use client'

import { useEffect, useRef } from 'react'
import { useSession } from 'next-auth/react'
import { useAuth } from '@/lib/contexts/auth-context'

/**
 * Runs on every page — syncs NextAuth Google session into our useAuth context.
 * When user signs in with Google, NextAuth creates a session with logicembToken.
 * This component detects that and calls signIn() to store it in localStorage.
 */
export default function GoogleAuthSync() {
  const { data: session, status } = useSession()
  const { signIn, user } = useAuth()
  const synced = useRef(false)

  useEffect(() => {
    // Already synced or no session yet
    if (synced.current) return
    if (status !== 'authenticated') return
    if (!session) return

    const s = session as unknown as {
      logicembToken?: string
      logicembUser?: {
        id: number
        full_name: string
        email: string
        role?: string
      }
    }

    // If NextAuth has logicemb data but our context doesn't
    if (s.logicembToken && s.logicembUser && !user) {
      synced.current = true
      signIn(s.logicembToken, s.logicembUser)
    }
  }, [session, status, signIn, user])

  return null
}
