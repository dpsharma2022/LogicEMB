'use client'

import { usePathname } from 'next/navigation'
import { Suspense } from 'react'
import Header from './Header'
import Footer from './Footer'
import LoadingBar from '@/components/ui/LoadingBar'
import CookieConsent from './CookieConsent'

export default function LayoutContent({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  
  // Don't show header/footer on admin pages
  const isAdminPage = pathname.startsWith('/admin')
  
  if (isAdminPage) {
    return (
      <>
        <Suspense fallback={null}>
          <LoadingBar />
        </Suspense>
        {children}
      </>
    )
  }
  
  return (
    <>
      <Suspense fallback={null}>
        <LoadingBar />
      </Suspense>
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
      <CookieConsent />
    </>
  )
}
