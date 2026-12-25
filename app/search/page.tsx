'use client'

import { useSearchParams } from 'next/navigation'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Search, Clock, BookOpen, FileText, ArrowRight } from 'lucide-react'
import { getPublishedTutorials } from '@/lib/api/tutorials'
import { getCourses } from '@/lib/api/courses'
import { getCategories } from '@/lib/api/categories'

type SearchResult = {
  id: string
  type: 'tutorial' | 'course'
  title: string
  description: string
  url: string
  category: string
  readTime?: string
  level?: string
}

export default function SearchPage() {
  const searchParams = useSearchParams()
  const query = searchParams.get('q') || ''
  const [results, setResults] = useState<SearchResult[]>([])
  const [filter, setFilter] = useState<'all' | 'tutorials' | 'courses'>('all')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const searchContent = async () => {
      setLoading(true)
      
      if (!query.trim()) {
        setResults([])
        setLoading(false)
        return
      }

      const searchLower = query.toLowerCase()
      const foundResults: SearchResult[] = []

      // Search tutorials
      try {
        const tutorials = await getPublishedTutorials()
        tutorials.forEach((tutorial) => {
          if (
            tutorial.title.toLowerCase().includes(searchLower) ||
            tutorial.excerpt.toLowerCase().includes(searchLower) ||
            tutorial.category.toLowerCase().includes(searchLower) ||
            tutorial.tags?.some(tag => tag.toLowerCase().includes(searchLower))
          ) {
            foundResults.push({
              id: tutorial.id,
              type: 'tutorial',
              title: tutorial.title,
              description: tutorial.excerpt,
              url: `/tutorials/${tutorial.slug}`,
              category: tutorial.category,
              readTime: tutorial.readTime,
              level: tutorial.difficulty,
            })
          }
        })
      } catch (error) {
        console.error('Error fetching tutorials:', error)
      }

      // Search the same published catalogue used by the courses page.
      try {
        const [courses, categories] = await Promise.all([getCourses(), getCategories()])
        courses.forEach((course) => {
          const category = categories.find((item) => item.id === course.category_id)?.name ?? 'Course'
          if (course.title.toLowerCase().includes(searchLower) ||
            (course.description ?? '').toLowerCase().includes(searchLower) || category.toLowerCase().includes(searchLower)) {
            foundResults.push({
              id: String(course.id),
              type: 'course',
              title: course.title,
              description: course.description ?? '',
              url: `/courses/${course.id}`,
              category,
            })
          }
        })
      } catch (error) {
        console.error('Error fetching courses:', error)
      }

      setResults(foundResults)
      setLoading(false)
    }

    searchContent()
  }, [query])

  const filteredResults = results.filter((result) => {
    if (filter === 'all') return true
    if (filter === 'tutorials') return result.type === 'tutorial'
    if (filter === 'courses') return result.type === 'course'
    return true
  })

  const tutorialCount = results.filter((r) => r.type === 'tutorial').length
  const courseCount = results.filter((r) => r.type === 'course').length

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-[1280px] mx-auto px-4 md:px-6 py-8 md:py-12">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-[#071A30] mb-3">
            Search Results
          </h1>
          {query && (
            <p className="text-gray-600">
              Showing results for: <span className="font-normal text-[#071A30]">&quot;{query}&quot;</span>
            </p>
          )}
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2 mb-6 border-b border-gray-200">
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 font-normal text-sm border-b-2 transition-colors ${
              filter === 'all'
                ? 'border-[#E65100] text-[#E65100]'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            All ({results.length})
          </button>
          <button
            onClick={() => setFilter('tutorials')}
            className={`px-4 py-2 font-normal text-sm border-b-2 transition-colors ${
              filter === 'tutorials'
                ? 'border-[#E65100] text-[#E65100]'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            Tutorials ({tutorialCount})
          </button>
          <button
            onClick={() => setFilter('courses')}
            className={`px-4 py-2 font-normal text-sm border-b-2 transition-colors ${
              filter === 'courses'
                ? 'border-[#E65100] text-[#E65100]'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            Courses ({courseCount})
          </button>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-[#E65100] border-t-transparent"></div>
          </div>
        )}

        {/* Empty State - No Query */}
        {!loading && !query && (
          <div className="text-center py-16">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 rounded-full mb-4">
              <Search className="text-gray-400" size={32} />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Start Searching</h2>
            <p className="text-gray-600 mb-6">
              Enter a search term to find tutorials and courses
            </p>
          </div>
        )}

        {/* Empty State - No Results */}
        {!loading && query && filteredResults.length === 0 && (
          <div className="text-center py-16">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 rounded-full mb-4">
              <Search className="text-gray-400" size={32} />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">No results found</h2>
            <p className="text-gray-600 mb-6">
              We couldn&apos;t find anything matching &quot;{query}&quot;. Try different keywords.
            </p>
            <div className="flex flex-wrap gap-2 justify-center">
              <span className="text-sm text-gray-500">Popular topics:</span>
              <Link
                href="/search?q=PCB"
                className="text-sm text-[#E65100] hover:underline"
              >
                PCB Design
              </Link>
              <span className="text-gray-300">•</span>
              <Link
                href="/search?q=Python"
                className="text-sm text-[#E65100] hover:underline"
              >
                Python
              </Link>
              <span className="text-gray-300">•</span>
              <Link
                href="/search?q=Embedded"
                className="text-sm text-[#E65100] hover:underline"
              >
                Embedded Systems
              </Link>
            </div>
          </div>
        )}

        {/* Results List */}
        {!loading && filteredResults.length > 0 && (
          <div className="space-y-4">
            {filteredResults.map((result) => (
              <Link
                key={`${result.type}-${result.id}`}
                href={result.url}
                className="block bg-white border border-gray-200 rounded-xl p-6 hover:border-[#E65100] hover:shadow-md transition-all group"
              >
                <div className="flex items-start gap-4">
                  {/* Icon */}
                  <div className="shrink-0 w-10 h-10 bg-[#E65100]/10 rounded-lg flex items-center justify-center">
                    {result.type === 'tutorial' ? (
                      <FileText className="text-[#E65100]" size={20} />
                    ) : (
                      <BookOpen className="text-[#E65100]" size={20} />
                    )}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    {/* Type Badge & Category */}
                    <div className="flex items-center gap-2 mb-2">
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-normal bg-[#E65100] text-white capitalize">
                        {result.type}
                      </span>
                      <span className="text-xs text-gray-500">{result.category}</span>
                      {result.level && (
                        <>
                          <span className="text-gray-300">•</span>
                          <span className="text-xs text-gray-500 capitalize">{result.level}</span>
                        </>
                      )}
                    </div>

                    {/* Title */}
                    <h3 className="text-lg font-bold text-gray-900 group-hover:text-[#E65100] transition-colors mb-2">
                      {result.title}
                    </h3>

                    {/* Description */}
                    <p className="text-sm text-gray-600 line-clamp-2 mb-3">
                      {result.description}
                    </p>

                    {/* Meta */}
                    <div className="flex items-center gap-4 text-xs text-gray-500">
                      {result.readTime && (
                        <span className="flex items-center gap-1">
                          <Clock size={14} />
                          {result.readTime}
                        </span>
                      )}
                      <span className="flex items-center gap-1 text-[#E65100] group-hover:gap-2 transition-all">
                        Read more
                        <ArrowRight size={14} />
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
