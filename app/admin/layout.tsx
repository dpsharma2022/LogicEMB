'use client'

import { useEffect, useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { ShieldAlert } from 'lucide-react'
import { Sidebar } from '@/components/admin/Sidebar'
import { TopBar } from '@/components/admin/TopBar'
import { ToastProvider } from '@/components/admin/Toast'
import { hasAction, type AdminPermissions } from '@/lib/admin/permissions'

const ADMIN_LOGIN_PATH = '/admin/logicemb-control-panel'

const FEATURE_PATHS: [string, string][] = [
  ['/admin/courses', 'courses'],
  ['/admin/tutorials', 'tutorials'],
  ['/admin/topics', 'topics'],
  ['/admin/projects', 'projects'],
  ['/admin/careers', 'careers'],
  ['/admin/users', 'users'],
  ['/admin/admins', 'admins'],
  ['/admin/visitors', 'visitors'],
  ['/admin/community', 'community'],
  ['/admin/analytics', 'analytics'],
  ['/admin/settings', 'settings'],
]

function featureForPath(pathname: string): string | null {
  if (pathname === '/admin') return 'dashboard'
  const match = FEATURE_PATHS.find(([prefix]) => pathname.startsWith(prefix))
  return match ? match[1] : null
}

const pageTitles: Record<string, string> = {
  '/admin': 'Dashboard',
  '/admin/courses': 'Courses',
  '/admin/courses/add': 'Add Course',
  '/admin/tutorials': 'Tutorials',
  '/admin/topics': 'Topics',
  '/admin/tutorials/add': 'Add Tutorial',
  '/admin/projects': 'Projects',
  '/admin/projects/add': 'Add Project',
  '/admin/careers': 'Careers',
  '/admin/careers/add': 'Add Job Posting',
  '/admin/users': 'Users',
  '/admin/admins': 'Admin Accounts',
  '/admin/visitors': 'Visitors',
  '/admin/community': 'Community moderation',
  '/admin/analytics': 'Analytics',
  '/admin/settings': 'Settings',
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [authChecked, setAuthChecked] = useState(false)
  const [isAdmin, setIsAdmin] = useState(false)
  const [role, setRole] = useState<string>('')
  const [userName, setUserName] = useState<string>('')
  const [permissions, setPermissions] = useState<AdminPermissions | null>(null)

  const isLoginPage = pathname === ADMIN_LOGIN_PATH || pathname === '/admin/login'

  useEffect(() => {
    if (isLoginPage) {
      setAuthChecked(true)
      return
    }

    // Check auth using main logicemb token + role
    try {
      const token = localStorage.getItem('logicemb_token')
      const userRaw = localStorage.getItem('logicemb_user')
      const expiry = localStorage.getItem('logicemb_token_expiry')

      // Check expiry
      if (expiry && Date.now() > parseInt(expiry, 10)) {
        router.replace(ADMIN_LOGIN_PATH)
        return
      }

      if (!token || !userRaw) {
        router.replace(ADMIN_LOGIN_PATH)
        return
      }

      const user = JSON.parse(userRaw)
      if (user?.role !== 'admin' && user?.role !== 'super_admin') {
        router.replace('/')
        return
      }

      setRole(user?.role ?? '')
      setUserName(user?.full_name ?? '')
      setPermissions(user?.permissions ?? null)
      setIsAdmin(true)
    } catch {
      router.replace(ADMIN_LOGIN_PATH)
    } finally {
      setAuthChecked(true)
    }
  }, [pathname, router, isLoginPage])

  // Login page — render without admin layout
  if (isLoginPage) {
    return <>{children}</>
  }

  // Block render until auth is confirmed — prevents flash
  if (!authChecked || !isAdmin) {
    return (
      <div className="min-h-screen bg-[#071A30] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-[#E65100] border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  const getPageTitle = () => {
    if (pathname.includes('/edit')) {
      if (pathname.includes('/courses/')) return 'Edit Course'
      if (pathname.includes('/tutorials/')) return 'Edit Tutorial'
      if (pathname.includes('/projects/')) return 'Edit Project'
      if (pathname.includes('/careers/')) return 'Edit Job Posting'
    }
    if (pathname.match(/^\/admin\/users\/[^/]+$/)) return 'User Details'
    if (pathname.match(/^\/admin\/careers\/[^/]+\/applications$/)) return 'Job Applications'
    return pageTitles[pathname] || 'Admin Panel'
  }

  const feature = featureForPath(pathname)
  const accessDenied = role !== 'super_admin' && feature !== null && !hasAction(permissions, feature, 'read')

  return (
    <ToastProvider>
      <div className="flex h-screen overflow-hidden bg-gray-50">
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} role={role} permissions={permissions} />
        <div className="flex-1 flex flex-col min-w-0">
          <TopBar title={getPageTitle()} role={role} userName={userName} onMenuClick={() => setSidebarOpen(true)} />
          <main className="flex-1 p-4 md:p-8 overflow-auto">
            {accessDenied ? (
              <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-orange-50 text-[#E65100]">
                  <ShieldAlert size={28} />
                </div>
                <h2 className="text-xl font-bold text-[#071A30]">You don&apos;t have access to this section</h2>
                <p className="mt-2 max-w-md text-sm text-gray-500">
                  Your account does not have permission to view this page. Contact a super admin if you think this is a mistake.
                </p>
              </div>
            ) : (
              children
            )}
          </main>
        </div>
      </div>
    </ToastProvider>
  )
}
