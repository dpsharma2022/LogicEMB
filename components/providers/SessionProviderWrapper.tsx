'use client'

import { SessionProvider } from 'next-auth/react'
import GoogleAuthSync from '@/components/providers/GoogleAuthSync'

export default function SessionProviderWrapper({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <SessionProvider>
      <GoogleAuthSync />
      {children}
    </SessionProvider>
  )
}
