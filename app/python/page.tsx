import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, Code2, Zap, BookOpen, Terminal, Download } from 'lucide-react'
import { BASE_URL } from '@/lib/api-client'
import { getPublishedTutorials } from '@/lib/api/tutorials'
import type { TutorialItem } from '@/lib/tutorials-data'
import type { CourseResponse } from '@/lib/api/courses'
import type { CategoryResponse } from '@/lib/api/categories'

async function getList<T>(path: string): Promise<T[]> {
  if (!BASE_URL) return []
  try {
    const response = await fetch(`${BASE_URL}${path}`, { next: { revalidate: 60 } })
    return response.ok ? await response.json() : []
  } catch { return [] }
}

export default async function PythonPage() {
  const [allCourses, allTutorials, categories] = await Promise.all([
    getList<CourseResponse>('/courses/'),
    getPublishedTutorials().then((items) => items.filter((tutorial) => tutorial.category === 'Python')).catch(() => [] as TutorialItem[]),
    getList<CategoryResponse>('/categories'),
  ])
  const pythonCategoryIds = new Set(categories.filter((category) => /python/i.test(category.name)).map((category) => category.id))
  const courses = allCourses.filter((course) => course.category_id != null && pythonCategoryIds.has(course.category_id))
  const articles = allTutorials.filter((tutorial) => tutorial.category === 'Python')
  const topics = Array.from(new Set(articles.map((tutorial) => tutorial.category)))
  return (
    <div className="w-full bg-white">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-green-50 to-emerald-50 border-b border-gray-200">
        <div className="max-w-[1280px] mx-auto px-6 py-14">
          <div className="max-w-3xl">
            <div className="flex items-center gap-2 mb-4">
              <Terminal className="text-[#FF9418]" size={32} />
              <h1 className="text-4xl md:text-5xl font-bold text-[#071A30]">
                Python Programming
              </h1>
            </div>
            <p className="text-lg text-gray-600 leading-relaxed mb-6">
              Learn Python for hardware automation, test scripting, data analysis, and embedded systems. 
              Master PySerial, PyVISA, Raspberry Pi, and MicroPython for real-world applications.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link
                href="#tutorials"
                className="px-6 py-3 bg-[#FF9418] text-white font-normal rounded hover:bg-[#E58110] transition-colors"
              >
                Start Learning
              </Link>
              <Link
                href="#courses"
                className="px-6 py-3 border border-gray-300 text-gray-700 font-normal rounded hover:border-[#FF9418] hover:text-[#FF9418] transition-colors"
              >
                View Courses
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Topics Section */}
      <section className="py-12 bg-white" id="topics">
        <div className="max-w-[1280px] mx-auto px-6">
          <h2 className="text-2xl font-bold text-[#071A30] mb-8">Python Topics</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {topics.map((topic) => (
              <Link
                key={topic}
                href={`/tutorials?category=${encodeURIComponent(topic)}`}
                className="p-5 rounded-lg border border-gray-200 bg-green-50 hover:border-[#FF9418] hover:shadow-md transition-all"
              >
                <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-lg bg-white/80 text-[#E65100]"><Code2 size={21} aria-hidden="true" /></span>
                <h3 className="font-bold text-[#071A30] text-sm mb-1">{topic}</h3>
                <p className="text-xs text-gray-500">Browse related tutorials</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Latest Tutorials */}
      <section className="py-12 bg-[#F9F9F9]" id="tutorials">
        <div className="max-w-[1280px] mx-auto px-6">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold text-[#071A30]">Latest Python Tutorials</h2>
            <Link
              href="/tutorials?category=Python"
              className="text-sm font-normal text-[#FF9418] hover:underline flex items-center gap-1"
            >
              View All <ArrowRight size={16} />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {articles.map((article) => (
              <Link
                key={article.id}
                href={`/tutorials/${article.slug}`}
                className="bg-white border border-gray-200 rounded-lg p-5 hover:shadow-md hover:border-[#FF9418] transition-all"
              >
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-xs px-2 py-0.5 rounded-full font-normal bg-green-100 text-green-700">
                    {article.category}
                  </span>
                  <span className="text-xs px-2 py-0.5 rounded-full font-normal bg-blue-100 text-blue-700">
                    {article.difficulty}
                  </span>
                </div>
                <h3 className="text-base font-bold text-[#071A30] line-clamp-2 leading-snug mb-2">
                  {article.title}
                </h3>
                <p className="text-sm text-gray-600 line-clamp-3 leading-relaxed mb-3">
                  {article.excerpt}
                </p>
                <div className="flex items-center gap-2 text-xs text-gray-400 pt-3 border-t border-gray-100">
                  <BookOpen size={14} />
                  <span>{article.readTime}</span>
                </div>
              </Link>
            ))}
            {articles.length === 0 && <p className="col-span-full rounded-lg border border-dashed border-gray-300 p-8 text-center text-sm text-gray-500">Published Python tutorials will appear here.</p>}
          </div>
        </div>
      </section>

      {/* Courses Section */}
      <section className="py-12 bg-white" id="courses">
        <div className="max-w-[1280px] mx-auto px-6">
          <h2 className="text-2xl font-bold text-[#071A30] mb-8">Featured Python Courses</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {courses.map((course) => (
              <div
                key={course.id}
                className="bg-white border border-gray-200 rounded-lg overflow-hidden hover:shadow-md hover:border-[#FF9418] transition-all"
              >
                <div className="h-32 bg-gradient-to-br from-green-50 to-emerald-100 flex items-center justify-center border-b border-gray-100">
                  <Code2 size={42} className="mx-auto text-white" aria-hidden="true" />
                </div>
                <div className="p-5 space-y-3">
                  <h3 className="text-base font-bold text-[#071A30] leading-snug">
                    {course.title}
                  </h3>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    {course.description}
                  </p>
                  <div className="flex flex-wrap gap-2 text-xs text-gray-500">
                    <span className="flex items-center gap-1">
                      <BookOpen size={12} />
                      {course.price === 0 ? 'Free' : `₹${Number(course.price).toLocaleString('en-IN')}`}
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <Zap size={12} />
                      {categories.find((category) => category.id === course.category_id)?.name ?? 'Course'}
                    </span>
                  </div>
                  <div className="text-xs text-gray-500 bg-green-50 px-2 py-1 rounded inline-block">
                    {course.slug}
                  </div>
                  <Link
                    href={`/courses/${course.id}`}
                    className="block w-full px-4 py-2 bg-[#FF9418] text-white text-sm font-normal text-center rounded hover:bg-[#E58110] transition-colors mt-3"
                  >
                    View Course
                  </Link>
                </div>
              </div>
            ))}
            {courses.length === 0 && <p className="col-span-full rounded-lg border border-dashed border-gray-300 p-8 text-center text-sm text-gray-500">Published Python courses will appear here.</p>}
          </div>
        </div>
      </section>

      {/* Code Examples Section */}
      <section className="py-12 bg-[#F9F9F9]">
        <div className="max-w-[1280px] mx-auto px-6">
          <h2 className="text-2xl font-bold text-[#071A30] mb-8">Python Code Examples</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
              <Code2 className="text-[#FF9418] mb-3" size={32} />
              <h3 className="text-lg font-bold text-[#071A30] mb-2">Hardware Scripts</h3>
              <p className="text-sm text-gray-600 mb-4">
                Download Python scripts for serial communication, instrument control, and automation.
              </p>
              <Link href="/python/examples" className="text-sm font-normal text-[#FF9418] hover:underline flex items-center gap-1">
                Browse Examples <ArrowRight size={14} />
              </Link>
            </div>
            <div className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
              <Download className="text-[#FF9418] mb-3" size={32} />
              <h3 className="text-lg font-bold text-[#071A30] mb-2">Libraries & Tools</h3>
              <p className="text-sm text-gray-600 mb-4">
                Essential Python libraries for hardware engineers - PySerial, PyVISA, RPi.GPIO, and more.
              </p>
              <Link href="/python/libraries" className="text-sm font-normal text-[#FF9418] hover:underline flex items-center gap-1">
                View Libraries <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
