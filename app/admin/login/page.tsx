'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

// Old /admin/login → redirects to secret route
export default function OldAdminLoginRedirect() {
  const router = useRouter()
  useEffect(() => {
    router.replace('/admin/logicemb-control-panel')
  }, [router])
  return null
}
