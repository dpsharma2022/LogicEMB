'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { Menu, X, Search, ChevronDown, User, LogOut, Settings } from 'lucide-react'
import { useAuth } from '@/lib/contexts/auth-context'
import { getCategories, type CategoryResponse } from '@/lib/api/categories'

export default function Header() {
  const router = useRouter()
  const { user, token, isLoading, signOut } = useAuth()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [topicsOpen, setTopicsOpen] = useState(false)
  const [resourcesOpen, setResourcesOpen] = useState(false)
  const [tutorialsOpen, setTutorialsOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [mobileTutorialsOpen, setMobileTutorialsOpen] = useState(false)
  const [mobileTopicsOpen, setMobileTopicsOpen] = useState(false)
  const [mobileResourcesOpen, setMobileResourcesOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [profileOpen, setProfileOpen] = useState(false)
  const [topicCategories, setTopicCategories] = useState<CategoryResponse[]>([])
  const profileRef = useRef<HTMLDivElement>(null)

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`)
      setSearchQuery('')
      setSearchOpen(false)
    }
  }

  const handleSignOut = () => {
    signOut()
    setProfileOpen(false)
    setMobileOpen(false)
    router.push('/')
  }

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
    getCategories().then(setTopicCategories).catch(() => setTopicCategories([]))
  }, [])

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Close the search palette with Escape
  useEffect(() => {
    if (!searchOpen) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSearchOpen(false)
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [searchOpen])

  // Open the search palette with Cmd/Ctrl + K
  useEffect(() => {
    const handleShortcut = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSearchOpen(true)
      }
    }
    document.addEventListener('keydown', handleShortcut)
    return () => document.removeEventListener('keydown', handleShortcut)
  }, [])

  const getInitials = (name: string) =>
    name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)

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
        <div className="h-16 flex items-center justify-between gap-4">

          {/* Logo */}
          <Link href="/" className="flex items-center shrink-0 group" aria-label="LogicEMB Home">
            <Image src="/only logo.png" alt="LogicEMB" width={58} height={58}
              className="h-14 w-14 object-contain group-hover:opacity-90 transition-opacity" priority />
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-6">
            <div className="relative py-2 -my-2"
              onMouseEnter={() => setTutorialsOpen(true)}
              onMouseLeave={() => setTutorialsOpen(false)}>
              <button className="flex items-center gap-1 text-sm text-gray-700 hover:text-[#E65100] font-normal transition-colors">
                Tutorials <ChevronDown size={14} className={`transition-transform ${tutorialsOpen ? 'rotate-180' : ''}`} />
              </button>
              {tutorialsOpen && (
                <div className="absolute top-full left-0 pt-2 w-56 z-50">
                  <div className="max-h-[70vh] overflow-y-auto bg-white rounded-lg shadow-xl border border-gray-200 py-2">
                    {tutorialsLinks.map((l) => (
                      <Link key={l.href} href={l.href}
                        className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 hover:text-[#E65100]">{l.label}</Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <Link href="/courses" className="text-sm text-gray-700 hover:text-[#E65100] font-normal transition-colors">Courses</Link>

            <div className="relative py-2 -my-2"
              onMouseEnter={() => setTopicsOpen(true)}
              onMouseLeave={() => setTopicsOpen(false)}>
              <button className="flex items-center gap-1 text-sm text-gray-700 hover:text-[#E65100] font-normal transition-colors">
                Topics <ChevronDown size={14} className={`transition-transform ${topicsOpen ? 'rotate-180' : ''}`} />
              </button>
              {topicsOpen && (
                <div className="absolute top-full left-0 pt-2 w-56 z-50">
                  <div className="max-h-[70vh] overflow-y-auto bg-white rounded-lg shadow-xl border border-gray-200 py-2">
                    {topicCategories.map((topic) => (
                      <Link key={topic.id} href={`/${topic.slug}`}
                        className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 hover:text-[#E65100]">{topic.name}</Link>
                    ))}
                    {topicCategories.length === 0 && <p className="px-4 py-2 text-xs text-gray-500">No active topics</p>}
                  </div>
                </div>
              )}
            </div>

            <Link href="/projects" className="text-sm text-gray-700 hover:text-[#E65100] font-normal transition-colors">Projects</Link>

            <a href="https://www.analog.com/ltspice" target="_blank" rel="noopener noreferrer" className="text-sm text-gray-700 hover:text-[#E65100] font-normal transition-colors">Simulator</a>

            <div className="relative py-2 -my-2"
              onMouseEnter={() => setResourcesOpen(true)}
              onMouseLeave={() => setResourcesOpen(false)}>
              <button className="flex items-center gap-1 text-sm text-gray-700 hover:text-[#E65100] font-normal transition-colors">
                Resources <ChevronDown size={14} className={`transition-transform ${resourcesOpen ? 'rotate-180' : ''}`} />
              </button>
              {resourcesOpen && (
                <div className="absolute top-full left-0 pt-2 w-48 z-50">
                  <div className="bg-white rounded-lg shadow-xl border border-gray-200 py-2">
                    {resourcesLinks.map((l) => (
                      <Link key={l.href} href={l.href}
                        className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 hover:text-[#E65100]">{l.label}</Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </nav>

          {/* Right: Search + Auth */}
          <div className="flex items-center gap-3">
            <button type="button" aria-label="Search" aria-expanded={searchOpen}
              className="flex items-center gap-2 rounded-lg border border-gray-200 bg-gray-50/80 px-2.5 py-2 text-sm text-gray-500 transition-colors hover:border-gray-300 hover:bg-white hover:text-[#E65100]"
              onClick={() => setSearchOpen(true)}>
              <Search size={18} />
              <span className="hidden lg:inline">Search</span>
              <kbd className="ml-1 hidden items-center rounded border border-gray-200 bg-white px-1.5 py-0.5 text-[10px] font-medium text-gray-400 lg:inline-flex">
                Ctrl K
              </kbd>
            </button>

            {!isLoading && (
              user && token ? (
                <div className="relative hidden sm:block" ref={profileRef}>
                  <button onClick={() => setProfileOpen(!profileOpen)}
                    className="flex items-center gap-2 group">
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#F4511E] to-[#BF360C] flex items-center justify-center text-white text-sm font-bold shadow-sm">
                      {getInitials(user.full_name)}
                    </div>
                    <ChevronDown size={14} className={`text-gray-500 transition-transform ${profileOpen ? 'rotate-180' : ''}`} />
                  </button>
                  {profileOpen && (
                    <div className="absolute top-full right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-gray-200 py-2 z-50">
                      <div className="px-4 py-3 border-b border-gray-100">
                        <p className="text-sm font-normal text-[#071A30] truncate">{user.full_name}</p>
                        <p className="text-xs text-gray-500 truncate">{user.email}</p>
                      </div>
                      <Link href="/profile" onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 hover:text-[#E65100]">
                        <User size={16} /> My Profile
                      </Link>
                      <Link href="/my-courses" onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 hover:text-[#E65100]">
                        <Settings size={16} /> My Courses
                      </Link>
                      <Link href="/order-history" onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 hover:text-[#E65100]">
                        <Settings size={16} /> Order History
                      </Link>
                      <Link href="/settings" onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 hover:text-[#E65100]">
                        <Settings size={16} /> Settings
                      </Link>
                      <div className="border-t border-gray-100 mt-1 pt-1">
                        <button onClick={handleSignOut}
                          className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-red-600 hover:bg-red-50">
                          <LogOut size={16} /> Sign Out
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <>
                  <Link href="/login"
                    className="hidden sm:inline-flex px-4 py-1.5 text-sm font-normal text-gray-700 border border-gray-300 rounded hover:border-gray-400 transition-colors">
                    Login
                  </Link>
                  <Link href="/signup"
                    className="hidden sm:inline-flex px-4 py-1.5 text-sm font-normal text-white bg-gradient-to-r from-[#F4511E] via-[#E65100] to-[#BF360C] rounded-lg shadow-sm hover:shadow-md hover:brightness-105 transition-all">
                    Sign Up
                  </Link>
                </>
              )
            )}

            <button type="button" className="md:hidden p-2 text-gray-700"
              onClick={() => setMobileOpen(!mobileOpen)}>
              {mobileOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Search palette — overlay, never pushes page content */}
        {searchOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Search"
            className="fixed inset-0 z-[100] flex items-start justify-center bg-[#071A30]/40 px-4 pt-24 backdrop-blur-sm"
            onClick={() => setSearchOpen(false)}
          >
            <div
              className="w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-black/5"
              onClick={(e) => e.stopPropagation()}
            >
              <form onSubmit={handleSearch} className="flex items-center gap-3 border-b border-gray-100 px-5 py-4">
                <Search size={20} className="shrink-0 text-[#E65100]" />
                <input
                  type="text"
                  autoFocus
                  placeholder="Search tutorials, courses, topics..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="flex-1 bg-transparent text-base text-[#071A30] outline-none placeholder:text-gray-400"
                />
                <button
                  type="submit"
                  className="shrink-0 rounded-lg bg-[#E65100] px-4 py-1.5 text-sm font-medium text-white transition-colors hover:bg-[#BF360C]"
                >
                  Search
                </button>
              </form>
              <div className="flex items-center gap-2 px-5 py-3 text-xs text-gray-400">
                <kbd className="rounded border border-gray-200 bg-gray-50 px-1.5 py-0.5 font-medium">Enter</kbd>
                <span>to search</span>
                <span className="mx-1 text-gray-300">•</span>
                <kbd className="rounded border border-gray-200 bg-gray-50 px-1.5 py-0.5 font-medium">Esc</kbd>
                <span>to close</span>
              </div>
            </div>
          </div>
        )}

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="md:hidden py-4 border-t border-gray-200 bg-white max-h-[calc(100vh-64px)] overflow-y-auto">
            <div className="flex flex-col gap-3">

              {user && token && (
                <div className="px-4 py-3 bg-orange-50 rounded-lg mx-2 mb-1">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#F4511E] to-[#BF360C] flex items-center justify-center text-white text-sm font-bold">
                      {getInitials(user.full_name)}
                    </div>
                    <div>
                      <p className="text-sm font-normal text-[#071A30]">{user.full_name}</p>
                      <p className="text-xs text-gray-500">{user.email}</p>
                    </div>
                  </div>
                </div>
              )}

              <div className="px-2">
                <button onClick={() => setMobileTutorialsOpen(!mobileTutorialsOpen)}
                  className="flex items-center justify-between w-full text-xs font-normal text-gray-500 mb-2 uppercase">
                  Tutorials <ChevronDown size={16} className={`transition-transform ${mobileTutorialsOpen ? 'rotate-180' : ''}`} />
                </button>
                {mobileTutorialsOpen && (
                  <div className="flex flex-col gap-2 ml-2">
                    {tutorialsLinks.map((l) => (
                      <Link key={l.href} href={l.href} onClick={() => setMobileOpen(false)}
                        className="py-1.5 text-sm text-gray-700 hover:text-[#E65100]">{l.label}</Link>
                    ))}
                  </div>
                )}
              </div>

              <Link href="/courses" onClick={() => setMobileOpen(false)}
                className="px-2 py-2 text-sm font-normal text-gray-700 hover:text-[#E65100]">Courses</Link>

              <div className="px-2">
                <button onClick={() => setMobileTopicsOpen(!mobileTopicsOpen)}
                  className="flex items-center justify-between w-full text-xs font-normal text-gray-500 mb-2 uppercase">
                  Topics <ChevronDown size={16} className={`transition-transform ${mobileTopicsOpen ? 'rotate-180' : ''}`} />
                </button>
                {mobileTopicsOpen && (
                  <div className="flex flex-col gap-2 ml-2">
                    {topicCategories.map((topic) => (
                      <Link key={topic.id} href={`/${topic.slug}`} onClick={() => setMobileOpen(false)}
                        className="py-1.5 text-sm text-gray-700 hover:text-[#E65100]">{topic.name}</Link>
                    ))}
                    {topicCategories.length === 0 && <span className="py-1.5 text-sm text-gray-500">No active topics</span>}
                  </div>
                )}
              </div>

              <Link href="/projects" onClick={() => setMobileOpen(false)}
                className="px-2 py-2 text-sm font-normal text-gray-700 hover:text-[#E65100]">Projects</Link>

              <a href="https://www.analog.com/ltspice" target="_blank" rel="noopener noreferrer" onClick={() => setMobileOpen(false)}
                className="px-2 py-2 text-sm font-normal text-gray-700 hover:text-[#E65100]">Simulator</a>

              <div className="px-2">
                <button onClick={() => setMobileResourcesOpen(!mobileResourcesOpen)}
                  className="flex items-center justify-between w-full text-xs font-normal text-gray-500 mb-2 uppercase">
                  Resources <ChevronDown size={16} className={`transition-transform ${mobileResourcesOpen ? 'rotate-180' : ''}`} />
                </button>
                {mobileResourcesOpen && (
                  <div className="flex flex-col gap-2 ml-2">
                    {resourcesLinks.map((l) => (
                      <Link key={l.href} href={l.href} onClick={() => setMobileOpen(false)}
                        className="py-1.5 text-sm text-gray-700 hover:text-[#E65100]">{l.label}</Link>
                    ))}
                  </div>
                )}
              </div>

              <div className="pt-2 flex flex-col gap-2 px-2">
                {user && token ? (
                  <>
                    <Link href="/profile" onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-2 px-4 py-2.5 text-sm font-normal text-gray-700 border border-gray-300 rounded-lg">
                      <User size={16} /> My Profile
                    </Link>
                    <button onClick={handleSignOut}
                      className="flex items-center justify-center gap-2 w-full px-4 py-2.5 text-sm font-normal text-red-600 border border-red-200 rounded-lg">
                      <LogOut size={16} /> Sign Out
                    </button>
                  </>
                ) : (
                  <>
                    <Link href="/login" onClick={() => setMobileOpen(false)}
                      className="w-full px-4 py-2 text-sm font-normal text-center text-gray-700 border border-gray-300 rounded">
                      Login
                    </Link>
                    <Link href="/signup" onClick={() => setMobileOpen(false)}
                      className="w-full px-4 py-2 text-sm font-normal text-center text-white bg-gradient-to-r from-[#F4511E] via-[#E65100] to-[#BF360C] rounded-lg shadow-sm">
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
