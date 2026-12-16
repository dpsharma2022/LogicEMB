'use client'

import React, { createContext, useContext, useEffect, useState } from 'react'
import type { AuthUser } from '@/lib/api/auth'

const TOKEN_KEY = 'logicemb_token'
const USER_KEY = 'logicemb_user'
const EXPIRY_KEY = 'logicemb_token_expiry'
export const AUTH_INVALID_EVENT = 'logicemb:auth-invalid'

interface AuthState {
  user: AuthUser | null
  token: string | null
  isLoading: boolean
}

interface AuthContextValue extends AuthState {
  signIn: (token: string, user: AuthUser, expiresInMinutes?: number) => void
  signOut: () => void
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>({
    user: null,
    token: null,
    isLoading: true,
  })

  useEffect(() => {
    try {
      const token = localStorage.getItem(TOKEN_KEY)
      const userRaw = localStorage.getItem(USER_KEY)
      const expiry = localStorage.getItem(EXPIRY_KEY)
      const user: AuthUser | null = userRaw ? (JSON.parse(userRaw) as AuthUser) : null

      // Check if token is expired
      if (token && expiry) {
        const expiryTime = parseInt(expiry, 10)
        if (Date.now() > expiryTime) {
          // Token expired — clear storage
          localStorage.removeItem(TOKEN_KEY)
          localStorage.removeItem(USER_KEY)
          localStorage.removeItem(EXPIRY_KEY)
          setState({ token: null, user: null, isLoading: false })
          return
        }
      }

      setState({ token, user, isLoading: false })
    } catch {
      setState({ token: null, user: null, isLoading: false })
    }
  }, [])

  useEffect(() => {
    function handleAuthInvalid() {
      setState({ token: null, user: null, isLoading: false })
    }

    window.addEventListener(AUTH_INVALID_EVENT, handleAuthInvalid)
    return () => window.removeEventListener(AUTH_INVALID_EVENT, handleAuthInvalid)
  }, [])

  function signIn(token: string, user: AuthUser, expiresInMinutes = 43200) {
    const expiryTime = Date.now() + expiresInMinutes * 60 * 1000
    localStorage.setItem(TOKEN_KEY, token)
    localStorage.setItem(USER_KEY, JSON.stringify(user))
    localStorage.setItem(EXPIRY_KEY, String(expiryTime))
    setState({ token, user, isLoading: false })
  }

  function signOut() {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
    localStorage.removeItem(EXPIRY_KEY)
    setState({ token: null, user: null, isLoading: false })
  }

  return (
    <AuthContext.Provider value={{ ...state, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return ctx
}
