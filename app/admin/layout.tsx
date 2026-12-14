'use client'

import { useEffect, useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { Sidebar } from '@/components/admin/Sidebar'
import { TopBar } from '@/components/admin/TopBar'
import { ToastProvider } from '@/components/admin/Toast'
import { initializeStorage } from '@/lib/admin/data-manager'

const pageTitles: Record<string, string> = {
  '/admin': 'Dashboard',
  '/admin/courses': 'Courses',
  '/admin/courses/add': 'Add Course',
  '/admin/tutorials': 'Tutorials',
  '/admin/tutorials/add': 'Add Tutorial',
  '/admin/projects': 'Projects',
  '/admin/projects/add': 'Add Project',
  '/admin/careers': 'Careers',
  '/admin/careers/add': 'Add Job Posting',
  '/admin/careers/applications': 'Job Applications',
  '/admin/users': 'Users',
  '/admin/analytics': 'Analytics',
  '/admin/settings': 'Settings',
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  useEffect(() => {
    // Skip everything on login page
    if (pathname === '/admin/login') return

    // Check authentication
    if (typeof window !== 'undefined') {
      const isLoggedIn = localStorage.getItem('admin_logged_in')
      if (!isLoggedIn) {
        router.push('/admin/login')
        return
      }

      // Initialize storage with seed data
      initializeStorage()
    }
  }, [router, pathname])

  // If it's the login page, render without layout
  if (pathname === '/admin/login') {
    return <>{children}</>
  }

  // Get page title
  const getPageTitle = () => {
    // Check for edit pages
    if (pathname.includes('/edit')) {
      if (pathname.includes('/courses/')) return 'Edit Course'
      if (pathname.includes('/tutorials/')) return 'Edit Tutorial'
      if (pathname.includes('/projects/')) return 'Edit Project'
      if (pathname.includes('/careers/')) return 'Edit Job Posting'
    }
    // Check for user detail pages
    if (pathname.match(/^\/admin\/users\/[^/]+$/)) return 'User Details'
    // Check for career application pages
    if (pathname.match(/^\/admin\/careers\/[^/]+\/applications$/)) return 'Job Applications'

    return pageTitles[pathname] || 'Admin Panel'
  }

  return (
    <ToastProvider>
      <div className="min-h-screen bg-gray-50 flex">
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

        <div className="flex-1 flex flex-col min-w-0">
          <TopBar
            title={getPageTitle()}
            onMenuClick={() => setSidebarOpen(true)}
          />

          <main className="flex-1 p-4 md:p-8 overflow-auto">{children}</main>
        </div>
      </div>
    </ToastProvider>
  )
}
