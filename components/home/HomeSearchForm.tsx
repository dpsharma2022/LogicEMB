'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Search } from 'lucide-react'

export default function HomeSearchForm() {
  const router = useRouter()
  const [query, setQuery] = useState('')

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const value = query.trim()
    if (value) router.push(`/search?q=${encodeURIComponent(value)}`)
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 flex max-w-xl flex-col gap-2 sm:flex-row sm:gap-0">
      <input
        type="search"
        placeholder="Search tutorials, courses, or topics..."
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        className="w-full flex-1 rounded border border-gray-300 px-3 py-2.5 text-sm focus:border-[#E65100] focus:outline-none sm:rounded-r-none"
      />
      <button
        type="submit"
        className="flex w-full items-center justify-center gap-2 rounded bg-[#E65100] px-4 py-2.5 text-white transition-colors hover:bg-[#BF360C] sm:w-auto sm:rounded-l-none"
      >
        <Search size={18} aria-hidden="true" />
        <span>Search</span>
      </button>
    </form>
  )
}
