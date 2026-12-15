'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { Menu, X, Search, ChevronDown, User, LogOut, Settings } from 'lucide-react'
import { useAuth } from '@/lib/contexts/auth-context'

export default function Header() {
  const router = useRouter()
  const { user, isLoading, signOut } = useAuth()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [topicsOpen, setTopicsOpen] = useState(false)
  const [resourcesOpen, setResourcesOpen] = useState(false)
  const [tutorialsOpen, setTutorialsOpen] = useState(false)
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false)
  const [mobileTutorialsOpen, setMobileTutorialsOpen] = useState(false)
  const [mobileTopicsOpen, setMobileTopicsOpen] = useState(false)
  const [mobileResourcesOpen, setMobileResourcesOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [profileOpen, setProfileOpen] = useState(false)
  const profileRef = useRef<HTMLDivElement>(null)

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`)
      setSearchQuery('')
      setMobileSearchOpen(false)
    }
  }

  const handleSignOut = () => {
    signOut()
    setProfileOpen(false)
    setMobileOpen(false)
    router.push('/')
  }

  // Close profile dropdown on outside click
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Get initials for avatar
  const getInitials = (name: string) => {
    return name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
  }

  const topicsLinks = [
    { label: 'Python', href: '/python' },
    { label: 'JavaScript', href: '/javascript' },
    { label: 'Java', href: '/java' },
    { label: 'C', href: '/c' },
    { label: 'C++', href: '/cpp' },
    { label: 'C#', href: '/csharp' },
    { label: 'SQL', href: '/sql' },
    { label: 'Embedded Systems', href: '/embedded' },
    { label: 'PCB Design', href: '/pcb-design' },
    { label: 'Microcontrollers', href: '/microcontrollers' },
    { label: 'Electronics', href: '/electronics' },
  ]

  const tutorialsLinks = [
    { label: 'All Tutorials', href: '/tutorials' },
    { label: 'PCB Design', href: '/tutorials?category=PCB+Design' },
    { label: 'Embedded C', href: '/tutorials?category=Embedded+C' },
    { label: 'Python', href: '/tutorials?category=Python' },
    { label: 'Electronics', href: '/tutorials?category=Electronics' },
    { label: 'Microcontrollers', href: '/tutorials?category=Microcontrollers' },
    { label: 'JavaScript', href: '/tutorials?category=JavaScript' },
  ]

  const resourcesLinks = [
    { label: 'Documentation', href: '/docs' },
    { label: 'Tools', href: '/tools' },
    { label: 'Community', href: '/community' },
  ]

  return (
    <header className={`sticky top-0 z-50 bg-white border-b border-gray-200 transition-shadow ${scrolled ? 'shadow-md' : ''}`}>
      <div className="max-w-[1280px] mx-auto px-4 md:px-6">
        <div className="h-14 flex items-center justify-between gap-4">
          {/* LEFT: Logo */}
          <Link href="/" className="flex items-center shrink-0 group" aria-label="LogicEMB Home">
            <Image
              src="/only logo.png"
              alt="LogicEMB"
              width={45}
              height={45}
              className="h-11 w-11 object-contain group-hover:opacity-90 transition-opacity"
              priority
            />
          </Link>

          {/* CENTER: Navigation */}
          <nav className="hidden md:flex items-center gap-6">
            {/* Tutorials Dropdown */}
            <div className="relative py-2 -my-2"
              onMouseEnter={() => setTutorialsOpen(true)}
              onMouseLeave={() => setTutorialsOpen(false)}>
              <button className="flex items-center gap-1 text-sm text-gray-700 hover:text-[#E65100] font-medium transition-colors">
                Tutorials
                <ChevronDown size={14} className={`transition-transform ${tutorialsOpen ? 'rotate-180' : ''}`} />
              </button>
              {tutorialsOpen && (
                <div className="absolute top-full left-0 pt-2 w-56 z-50">
                  <div className="bg-white rounded-lg shadow-xl border border-gray-200 py-2">
                    {tutorialsLinks.map((link) => (
                      <Link key={link.href} href={link.href}
                        className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 hover:text-[#E65100] transition-colors">
                        {link.label}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <Link href="/courses" className="text-sm text-gray-700 hover:text-[#E65100] font-medium transition-colors">
              Courses
            </Link>

            {/* Topics Dropdown */}
            <div className="relative py-2 -my-2"
              onMouseEnter={() => setTopicsOpen(true)}
              onMouseLeave={() => setTopicsOpen(false)}>
              <button className="flex items-center gap-1 text-sm text-gray-700 hover:text-[#E65100] font-medium transition-colors">
                Topics
                <ChevronDown size={14} className={`transition-transform ${topicsOpen ? 'rotate-180' : ''}`} />
              </button>
              {topicsOpen && (
                <div className="absolute top-full left-0 pt-2 w-56 z-50">
                  <div className="bg-white rounded-lg shadow-xl border border-gray-200 py-2">
                    {topicsLinks.map((link) => (
                      <Link key={link.href} href={link.href}
                        className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 hover:text-[#E65100] transition-colors">
                        {link.label}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <Link href="/projects" className="text-sm text-gray-700 hover:text-[#E65100] font-medium transition-colors">
              Projects
            </Link>

            {/* Resources Dropdown */}
            <div className="relative py-2 -my-2"
              onMouseEnter={() => setResourcesOpen(true)}
              onMouseLeave={() => setResourcesOpen(false)}>
              <button className="flex items-center gap-1 text-sm text-gray-700 hover:text-[#E65100] font-medium transition-colors">
                Resources
                <ChevronDown size={14} className={`transition-transform ${resourcesOpen ? 'rotate-180' : ''}`} />
              </button>
              {resourcesOpen && (
                <div className="absolute top-full left-0 pt-2 w-48 z-50">
                  <div className="bg-white rounded-lg shadow-xl border border-gray-200 py-2">
                    {resourcesLinks.map((link) => (
                      <Link key={link.href} href={link.href}
                        className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 hover:text-[#E65100] transition-colors">
                        {link.label}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </nav>

          {/* RIGHT: Search + Auth Buttons */}
          <div className="flex items-center gap-3">
            <form onSubmit={handleSearch} className="hidden sm:flex items-center gap-2 w-48 border border-gray-200 rounded px-3 py-1.5 text-sm">
              <Search size={16} className="text-gray-400" />
              <input
                type="text"
                placeholder="Search..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1 outline-none bg-transparent text-sm focus:outline-none"
              />
            </form>

            <button type="button" className="sm:hidden p-2 text-gray-700"
              onClick={() => setMobileSearchOpen(!mobileSearchOpen)} aria-label="Toggle search">
              <Search size={20} />
            </button>

            {/* Auth Section */}
            {!isLoading && (
              <>
                {user ? (
                  /* ── Logged In: Profile Avatar + Dropdown ── */
                  <div className="relative hidden sm:block" ref={profileRef}>
                    <button
                      onClick={() => setProfileOpen(!profileOpen)}
                      className="flex items-center gap-2 group"
                      aria-label="Profile menu"
                    >
                      {/* Avatar */}
                      <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#F4511E] to-[#BF360C] flex items-center justify-center text-white text-sm font-bold shadow-sm group-hover:shadow-md transition-shadow">
                        {getInitials(user.full_name)}
                      </div>
                      <ChevronDown size={14} className={`text-gray-500 transition-transform ${profileOpen ? 'rotate-180' : ''}`} />
                    </button>

                    {/* Profile Dropdown */}
                    {profileOpen && (
                      <div className="absolute top-full right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-gray-200 py-2 z-50">
                        {/* User info */}
                        <div className="px-4 py-3 border-b border-gray-100">
                          <p className="text-sm font-semibold text-[#071A30] truncate">{user.full_name}</p>
                          <p className="text-xs text-gray-500 truncate">{user.email}</p>
                        </div>
                        {/* Links */}
                        <Link href="/profile" onClick={() => setProfileOpen(false)}
                          className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 hover:text-[#E65100] transition-colors">
                          <User size={16} />
                          My Profile
                        </Link>
                        <Link href="/courses" onClick={() => setProfileOpen(false)}
                          className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 hover:text-[#E65100] transition-colors">
                          <Settings size={16} />
                          My Courses
                        </Link>
                        <div className="border-t border-gray-100 mt-1 pt-1">
                          <button onClick={handleSignOut}
                            className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors">
                            <LogOut size={16} />
                            Sign Out
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  /* ── Logged Out: Login + Sign Up ── */
                  <>
                    <Link href="/login"
                      className="hidden sm:inline-flex px-4 py-1.5 text-sm font-medium text-gray-700 border border-gray-300 rounded hover:border-gray-400 transition-colors">
                      Login
                    </Link>
                    <Link href="/signup"
                      className="hidden sm:inline-flex px-4 py-1.5 text-sm font-semibold text-white bg-gradient-to-r from-[#F4511E] via-[#E65100] to-[#BF360C] rounded-lg shadow-sm hover:shadow-md hover:brightness-105 transition-all">
                      Sign Up
                    </Link>
                  </>
                )}
              </>
            )}

            {/* Mobile Menu Button */}
            <button type="button" className="md:hidden p-2 text-gray-700"
              onClick={() => setMobileOpen(!mobileOpen)} aria-label="Toggle menu">
              {mobileOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile Search Bar */}
        {mobileSearchOpen && (
          <div className="md:hidden py-3 px-4 border-t border-gray-200 bg-white">
            <form onSubmit={handleSearch} className="flex items-center gap-2 border border-gray-200 rounded px-3 py-2">
              <Search size={16} className="text-gray-400" />
              <input type="text" placeholder="Search..." value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)} className="flex-1 outline-none bg-transparent text-sm" />
            </form>
          </div>
        )}

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="md:hidden py-4 border-t border-gray-200 bg-white max-h-[calc(100vh-56px)] overflow-y-auto">
            <div className="flex flex-col gap-3">
              {/* Mobile User Info (if logged in) */}
              {user && (
                <div className="px-4 py-3 bg-orange-50 rounded-lg mx-2 mb-1">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#F4511E] to-[#BF360C] flex items-center justify-center text-white text-sm font-bold">
                      {getInitials(user.full_name)}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-[#071A30]">{user.full_name}</p>
                      <p className="text-xs text-gray-500">{user.email}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Tutorials Mobile */}
              <div className="px-2">
                <button onClick={() => setMobileTutorialsOpen(!mobileTutorialsOpen)}
                  className="flex items-center justify-between w-full text-xs font-semibold text-gray-500 mb-2 uppercase">
                  Tutorials
                  <ChevronDown size={16} className={`transition-transform ${mobileTutorialsOpen ? 'rotate-180' : ''}`} />
                </button>
                {mobileTutorialsOpen && (
                  <div className="flex flex-col gap-2 ml-2">
                    {tutorialsLinks.map((link) => (
                      <Link key={link.href} href={link.href}
                        className="py-1.5 text-sm text-gray-700 hover:text-[#E65100]"
                        onClick={() => setMobileOpen(false)}>{link.label}</Link>
                    ))}
                  </div>
                )}
              </div>

              <Link href="/courses" className="px-2 py-2 text-sm font-medium text-gray-700 hover:text-[#E65100]"
                onClick={() => setMobileOpen(false)}>Courses</Link>

              {/* Topics Mobile */}
              <div className="px-2">
                <button onClick={() => setMobileTopicsOpen(!mobileTopicsOpen)}
                  className="flex items-center justify-between w-full text-xs font-semibold text-gray-500 mb-2 uppercase">
                  Topics
                  <ChevronDown size={16} className={`transition-transform ${mobileTopicsOpen ? 'rotate-180' : ''}`} />
                </button>
                {mobileTopicsOpen && (
                  <div className="flex flex-col gap-2 ml-2">
                    {topicsLinks.map((link) => (
                      <Link key={link.href} href={link.href}
                        className="py-1.5 text-sm text-gray-700 hover:text-[#E65100]"
                        onClick={() => setMobileOpen(false)}>{link.label}</Link>
                    ))}
                  </div>
                )}
              </div>

              <Link href="/projects" className="px-2 py-2 text-sm font-medium text-gray-700 hover:text-[#E65100]"
                onClick={() => setMobileOpen(false)}>Projects</Link>

              {/* Resources Mobile */}
              <div className="px-2">
                <button onClick={() => setMobileResourcesOpen(!mobileResourcesOpen)}
                  className="flex items-center justify-between w-full text-xs font-semibold text-gray-500 mb-2 uppercase">
                  Resources
                  <ChevronDown size={16} className={`transition-transform ${mobileResourcesOpen ? 'rotate-180' : ''}`} />
                </button>
                {mobileResourcesOpen && (
                  <div className="flex flex-col gap-2 ml-2">
                    {resourcesLinks.map((link) => (
                      <Link key={link.href} href={link.href}
                        className="py-1.5 text-sm text-gray-700 hover:text-[#E65100]"
                        onClick={() => setMobileOpen(false)}>{link.label}</Link>
                    ))}
                  </div>
                )}
              </div>

              {/* Mobile Auth */}
              <div className="pt-2 flex flex-col gap-2 px-2">
                {user ? (
                  <>
                    <Link href="/profile" onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-gray-700 border border-gray-300 rounded-lg">
                      <User size={16} />
                      My Profile
                    </Link>
                    <button onClick={handleSignOut}
                      className="flex items-center justify-center gap-2 w-full px-4 py-2.5 text-sm font-medium text-red-600 border border-red-200 rounded-lg">
                      <LogOut size={16} />
                      Sign Out
                    </button>
                  </>
                ) : (
                  <>
                    <Link href="/login" onClick={() => setMobileOpen(false)}
                      className="w-full px-4 py-2 text-sm font-medium text-center text-gray-700 border border-gray-300 rounded">
                      Login
                    </Link>
                    <Link href="/signup" onClick={() => setMobileOpen(false)}
                      className="w-full px-4 py-2 text-sm font-semibold text-center text-white bg-gradient-to-r from-[#F4511E] via-[#E65100] to-[#BF360C] rounded-lg shadow-sm">
                      Sign Up
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  )
}


export default function Header() {
  const router = useRouter()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [topicsOpen, setTopicsOpen] = useState(false)
  const [resourcesOpen, setResourcesOpen] = useState(false)
  const [tutorialsOpen, setTutorialsOpen] = useState(false)
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false)
  const [mobileTutorialsOpen, setMobileTutorialsOpen] = useState(false)
  const [mobileTopicsOpen, setMobileTopicsOpen] = useState(false)
  const [mobileResourcesOpen, setMobileResourcesOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`)
      setSearchQuery('')
      setMobileSearchOpen(false)
    }
  }

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const topicsLinks = [
    { label: 'Python', href: '/python' },
    { label: 'JavaScript', href: '/javascript' },
    { label: 'Java', href: '/java' },
    { label: 'C', href: '/c' },
    { label: 'C++', href: '/cpp' },
    { label: 'C#', href: '/csharp' },
    { label: 'SQL', href: '/sql' },
    { label: 'Embedded Systems', href: '/embedded' },
    { label: 'PCB Design', href: '/pcb-design' },
    { label: 'Microcontrollers', href: '/microcontrollers' },
    { label: 'Electronics', href: '/electronics' },
  ]

  const tutorialsLinks = [
    { label: 'All Tutorials', href: '/tutorials' },
    { label: 'PCB Design', href: '/tutorials?category=PCB+Design' },
    { label: 'Embedded C', href: '/tutorials?category=Embedded+C' },
    { label: 'Python', href: '/tutorials?category=Python' },
    { label: 'Electronics', href: '/tutorials?category=Electronics' },
    { label: 'Microcontrollers', href: '/tutorials?category=Microcontrollers' },
    { label: 'JavaScript', href: '/tutorials?category=JavaScript' },
  ]

  const resourcesLinks = [
    { label: 'Documentation', href: '/docs' },
    { label: 'Tools', href: '/tools' },
    { label: 'Community', href: '/community' },
  ]

  return (
    <header className={`sticky top-0 z-50 bg-white border-b border-gray-200 transition-shadow ${scrolled ? 'shadow-md' : ''}`}>
      <div className="max-w-[1280px] mx-auto px-4 md:px-6">
        <div className="h-14 flex items-center justify-between gap-4">
          {/* LEFT: Logo */}
          <Link href="/" className="flex items-center shrink-0 group" aria-label="LogicEMB Home">
            <Image
              src="/only logo.png"
              alt="LogicEMB"
              width={45}
              height={45}
              className="h-11 w-11 object-contain group-hover:opacity-90 transition-opacity"
              priority
            />
          </Link>

          {/* CENTER: Navigation */}
          <nav className="hidden md:flex items-center gap-6">
            {/* Tutorials Dropdown */}
            <div 
              className="relative py-2 -my-2"
              onMouseEnter={() => setTutorialsOpen(true)}
              onMouseLeave={() => setTutorialsOpen(false)}
            >
              <button
                className="flex items-center gap-1 text-sm text-gray-700 hover:text-[#E65100] font-medium transition-colors"
              >
                Tutorials
                <ChevronDown size={14} className={`transition-transform ${tutorialsOpen ? 'rotate-180' : ''}`} />
              </button>
              {tutorialsOpen && (
                <div className="absolute top-full left-0 pt-2 w-56 z-50">
                  <div className="bg-white rounded-lg shadow-xl border border-gray-200 py-2">
                    {tutorialsLinks.map((link) => (
                      <Link
                        key={link.href}
                        href={link.href}
                        className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 hover:text-[#E65100] transition-colors"
                      >
                        {link.label}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <Link
              href="/courses"
              className="text-sm text-gray-700 hover:text-[#E65100] font-medium transition-colors"
            >
              Courses
            </Link>
            
            {/* Topics Dropdown */}
            <div 
              className="relative py-2 -my-2"
              onMouseEnter={() => setTopicsOpen(true)}
              onMouseLeave={() => setTopicsOpen(false)}
            >
              <button
                className="flex items-center gap-1 text-sm text-gray-700 hover:text-[#E65100] font-medium transition-colors"
              >
                Topics
                <ChevronDown size={14} className={`transition-transform ${topicsOpen ? 'rotate-180' : ''}`} />
              </button>
              {topicsOpen && (
                <div className="absolute top-full left-0 pt-2 w-56 z-50">
                  <div className="bg-white rounded-lg shadow-xl border border-gray-200 py-2">
                    {topicsLinks.map((link) => (
                      <Link
                        key={link.href}
                        href={link.href}
                        className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 hover:text-[#E65100] transition-colors"
                      >
                        {link.label}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <Link
              href="/projects"
              className="text-sm text-gray-700 hover:text-[#E65100] font-medium transition-colors"
            >
              Projects
            </Link>

            {/* Resources Dropdown */}
            <div 
              className="relative py-2 -my-2"
              onMouseEnter={() => setResourcesOpen(true)}
              onMouseLeave={() => setResourcesOpen(false)}
            >
              <button
                className="flex items-center gap-1 text-sm text-gray-700 hover:text-[#E65100] font-medium transition-colors"
              >
                Resources
                <ChevronDown size={14} className={`transition-transform ${resourcesOpen ? 'rotate-180' : ''}`} />
              </button>
              {resourcesOpen && (
                <div className="absolute top-full left-0 pt-2 w-48 z-50">
                  <div className="bg-white rounded-lg shadow-xl border border-gray-200 py-2">
                    {resourcesLinks.map((link) => (
                      <Link
                        key={link.href}
                        href={link.href}
                        className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 hover:text-[#E65100] transition-colors"
                      >
                        {link.label}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </nav>

          {/* RIGHT: Search + Buttons */}
          <div className="flex items-center gap-3">
            <form onSubmit={handleSearch} className="hidden sm:flex items-center gap-2 w-48 border border-gray-200 rounded px-3 py-1.5 text-sm">
              <Search size={16} className="text-gray-400" />
              <input
                type="text"
                placeholder="Search..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1 outline-none bg-transparent text-sm focus:outline-none"
              />
            </form>
            
            {/* Mobile Search Icon */}
            <button
              type="button"
              className="sm:hidden p-2 text-gray-700"
              onClick={() => setMobileSearchOpen(!mobileSearchOpen)}
              aria-label="Toggle search"
            >
              <Search size={20} />
            </button>

            <Link
              href="/login"
              className="hidden sm:inline-flex px-4 py-1.5 text-sm font-medium text-gray-700 border border-gray-300 rounded hover:border-gray-400 transition-colors"
            >
              Login
            </Link>
            <Link
              href="/signup"
              className="hidden sm:inline-flex px-4 py-1.5 text-sm font-semibold text-white bg-gradient-to-r from-[#F4511E] via-[#E65100] to-[#BF360C] rounded-lg shadow-sm hover:shadow-md hover:brightness-105 transition-all"
            >
              Sign Up
            </Link>

            {/* Mobile Menu Button */}
            <button
              type="button"
              className="md:hidden p-2 text-gray-700"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile Search Bar */}
        {mobileSearchOpen && (
          <div className="md:hidden py-3 px-4 border-t border-gray-200 bg-white">
            <form onSubmit={handleSearch} className="flex items-center gap-2 border border-gray-200 rounded px-3 py-2">
              <Search size={16} className="text-gray-400" />
              <input
                type="text"
                placeholder="Search..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1 outline-none bg-transparent text-sm"
              />
            </form>
          </div>
        )}

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="md:hidden py-4 border-t border-gray-200 bg-white max-h-[calc(100vh-56px)] overflow-y-auto">
            <div className="flex flex-col gap-3">
              {/* Tutorials Mobile - Accordion */}
              <div className="px-2">
                <button 
                  onClick={() => setMobileTutorialsOpen(!mobileTutorialsOpen)}
                  className="flex items-center justify-between w-full text-xs font-semibold text-gray-500 mb-2 uppercase"
                >
                  Tutorials
                  <ChevronDown size={16} className={`transition-transform ${mobileTutorialsOpen ? 'rotate-180' : ''}`} />
                </button>
                {mobileTutorialsOpen && (
                  <div className="flex flex-col gap-2 ml-2">
                    {tutorialsLinks.map((link) => (
                      <Link
                        key={link.href}
                        href={link.href}
                        className="py-1.5 text-sm text-gray-700 hover:text-[#E65100]"
                        onClick={() => setMobileOpen(false)}
                      >
                        {link.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              <Link
                href="/courses"
                className="px-2 py-2 text-sm font-medium text-gray-700 hover:text-[#E65100]"
                onClick={() => setMobileOpen(false)}
              >
                Courses
              </Link>
              
              {/* Topics Mobile - Accordion */}
              <div className="px-2">
                <button 
                  onClick={() => setMobileTopicsOpen(!mobileTopicsOpen)}
                  className="flex items-center justify-between w-full text-xs font-semibold text-gray-500 mb-2 uppercase"
                >
                  Topics
                  <ChevronDown size={16} className={`transition-transform ${mobileTopicsOpen ? 'rotate-180' : ''}`} />
                </button>
                {mobileTopicsOpen && (
                  <div className="flex flex-col gap-2 ml-2">
                    {topicsLinks.map((link) => (
                      <Link
                        key={link.href}
                        href={link.href}
                        className="py-1.5 text-sm text-gray-700 hover:text-[#E65100]"
                        onClick={() => setMobileOpen(false)}
                      >
                        {link.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              <Link
                href="/projects"
                className="px-2 py-2 text-sm font-medium text-gray-700 hover:text-[#E65100]"
                onClick={() => setMobileOpen(false)}
              >
                Projects
              </Link>

              {/* Resources Mobile - Accordion */}
              <div className="px-2">
                <button 
                  onClick={() => setMobileResourcesOpen(!mobileResourcesOpen)}
                  className="flex items-center justify-between w-full text-xs font-semibold text-gray-500 mb-2 uppercase"
                >
                  Resources
                  <ChevronDown size={16} className={`transition-transform ${mobileResourcesOpen ? 'rotate-180' : ''}`} />
                </button>
                {mobileResourcesOpen && (
                  <div className="flex flex-col gap-2 ml-2">
                    {resourcesLinks.map((link) => (
                      <Link
                        key={link.href}
                        href={link.href}
                        className="py-1.5 text-sm text-gray-700 hover:text-[#E65100]"
                        onClick={() => setMobileOpen(false)}
                      >
                        {link.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              <div className="pt-2 flex flex-col gap-2">
                <Link
                  href="/login"
                  className="w-full px-4 py-2 text-sm font-medium text-center text-gray-700 border border-gray-300 rounded"
                  onClick={() => setMobileOpen(false)}
                >
                  Login
                </Link>
                <Link
                  href="/signup"
                  className="w-full px-4 py-2 text-sm font-semibold text-center text-white bg-gradient-to-r from-[#F4511E] via-[#E65100] to-[#BF360C] rounded-lg shadow-sm"
                  onClick={() => setMobileOpen(false)}
                >
                  Sign Up
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  )
}
