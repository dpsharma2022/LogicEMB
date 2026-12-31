import Image from 'next/image'
import Link from 'next/link'
import { TrendingUp, Users, BookOpen, Zap, ArrowRight, Clock3 } from 'lucide-react'
import type { CategoryResponse } from '@/lib/api/categories'
import NewsletterForm from '@/components/home/NewsletterForm'
import TopicTicker from '@/components/home/TopicTicker'
import HomeSearchForm from '@/components/home/HomeSearchForm'
import { BASE_URL } from '@/lib/api-client'
import { getPublishedTutorials } from '@/lib/api/tutorials'
import type { CourseResponse } from '@/lib/api/courses'
import type { TutorialItem } from '@/lib/tutorials-data'

async function getPublicList<T>(path: string): Promise<T[]> {
  if (!BASE_URL) return []
  try {
    const response = await fetch(`${BASE_URL}${path}`, { next: { revalidate: 60 } })
    return response.ok ? await response.json() : []
  } catch {
    return []
  }
}

export default async function HomePage() {
  const [courses, tutorialResult, topics] = await Promise.all([
    getPublicList<CourseResponse>('/courses/?limit=100'),
    getPublishedTutorials().then((items) => ({ items, error: false })).catch(() => ({ items: [] as TutorialItem[], error: true })),
    getPublicList<CategoryResponse>('/categories/?limit=100'),
  ])
  const tutorials = tutorialResult.items
  const tutorialError = tutorialResult.error
  const popularTags = Array.from(tutorials.reduce((counts, tutorial) => {
    for (const value of tutorial.tags) {
      const label = value.trim()
      if (label) {
        const key = label.toLocaleLowerCase()
        const current = counts.get(key)
        counts.set(key, { label: current?.label ?? label, count: (current?.count ?? 0) + 1 })
      }
    }
    return counts
  }, new Map<string, { label: string; count: number }>()).values())
    .sort((left, right) => right.count - left.count || left.label.localeCompare(right.label))
    .slice(0, 18)
  return (
    <div className="w-full bg-white">
      <TopicTicker />
      
      {/* ========================================================================= */}
      {/* HERO SECTION                                                              */}
      {/* ========================================================================= */}
      <section className="bg-[#F9F9F9] border-b border-gray-200">
        <div className="max-w-[1280px] mx-auto px-4 md:px-6 py-8 md:py-14 grid grid-cols-1 lg:grid-cols-[1fr_550px] gap-6 md:gap-10 items-center">
          {/* Left Content */}
          <div>
            <h1 className="text-2xl sm:text-3xl md:text-5xl font-bold text-[#071A30] leading-tight">
              Learn Electronics & Programming the Right Way
            </h1>
            <p className="text-sm sm:text-base md:text-lg text-gray-600 mt-4 max-w-xl leading-relaxed">
              Master PCB design, embedded systems, Python, C/C++, and JavaScript through comprehensive tutorials, courses, and hands-on projects. From circuit fundamentals to advanced firmware development.
            </p>

            {/* Search Bar */}
            <HomeSearchForm />

            {/* Stats Row */}
            <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-4 sm:gap-6 mt-6 md:mt-8">
              <div className="flex items-center gap-2 text-sm text-gray-700">
                <TrendingUp size={20} className="text-[#E65100]" />
                <span className="font-normal">{tutorials.length}</span>
                <span>Tutorials</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-700">
                <Users size={20} className="text-[#E65100]" />
                <span className="font-normal">50K+</span>
                <span>Learners</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-700">
                <BookOpen size={20} className="text-[#E65100]" />
                <span className="font-normal">{courses.length}</span>
                <span>Courses</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-700">
                <Zap size={20} className="text-[#E65100]" />
                <span className="font-normal">Free</span>
                <span>Access</span>
              </div>
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 mt-6">
              <Link
                href="/courses"
                className="px-6 py-2.5 bg-[#E65100] text-white font-normal rounded hover:bg-[#BF360C] transition-colors text-center w-full sm:w-auto"
              >
                Explore Courses
              </Link>
              <Link
                href="/tutorials"
                className="px-6 py-2.5 border border-gray-300 text-gray-700 font-normal rounded hover:border-[#E65100] hover:text-[#E65100] transition-colors text-center w-full sm:w-auto"
              >
                Browse Tutorials
              </Link>
            </div>
          </div>

          {/* Right Image */}
          <div className="w-full h-[250px] sm:h-[350px] lg:h-[450px]">
            <Image
              src="/hero-img.jpg"
              alt="LogicEMB Learning Platform"
              width={550}
              height={500}
              sizes="(max-width: 1024px) 100vw, 550px"
              priority
              className="w-full h-full rounded-xl object-cover shadow-lg"
            />
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* COURSES SECTION — right after hero                                        */}
      {/* ========================================================================= */}
      <section className="py-8 md:py-14 bg-white">
        <div className="max-w-[1280px] mx-auto px-4 md:px-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-xl sm:text-2xl font-bold text-[#071A30]">Courses</h2>
            <Link
              href="/courses"
              className="text-sm font-normal text-gray-600 border border-gray-300 px-4 py-1.5 rounded-full hover:border-[#E65100] hover:text-[#E65100] transition-colors flex items-center gap-1"
            >
              View All <ArrowRight size={14} />
            </Link>
          </div>

          {/* Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {courses.slice(0, 6).map((course) => (
              <div
                key={course.id}
                className="group bg-white border border-gray-200 rounded-2xl overflow-hidden hover:border-[#E65100]/40 hover:shadow-xl hover:shadow-[#071A30]/[0.07] transition-all duration-300 flex flex-col"
              >
                <div className="relative h-[176px] flex flex-col justify-between p-5 overflow-hidden bg-gradient-to-br from-[#0d1b2a] via-[#164536] to-[#287452]">
                  {course.thumbnail_url && (
                    <Image src={course.thumbnail_url} alt={course.title} fill unoptimized sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw" className="object-cover" />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#071A30]/85 via-[#071A30]/25 to-transparent" />
                  <div className="absolute -right-8 -top-12 h-40 w-40 rounded-full border border-white/10 group-hover:scale-110 transition-transform duration-500" />
                  <div className="absolute -right-2 -top-5 h-28 w-28 rounded-full border border-white/10" />
                  <span className="relative z-10 self-start inline-flex items-center rounded-full border border-white/20 bg-white/10 px-2.5 py-1 text-[11px] font-medium tracking-wide text-white/90 backdrop-blur-sm">
                    {course.price === 0 ? 'FREE COURSE' : 'FEATURED COURSE'}
                  </span>
                  <div className="relative z-10 mt-auto">
                    <h3 className="text-white font-bold text-xl leading-snug drop-shadow-sm line-clamp-2">
                      {course.title}
                    </h3>
                    <p className="text-white/75 text-sm mt-2 font-medium">
                      {course.price === 0 ? 'Free course' : `Rs. ${Number(course.price).toLocaleString('en-IN')}`}
                    </p>
                  </div>
                </div>

                <div className="p-5 flex flex-col flex-1">
                  <p className="text-sm text-gray-600 leading-relaxed line-clamp-2 min-h-[2.75rem]">
                    {course.description || 'View the published course curriculum.'}
                  </p>
                  <div className="flex items-center gap-2 text-xs text-gray-500 mt-4 mb-4">
                    <Clock3 size={14} className="text-[#E65100]" />
                    <span>Learn at your own pace</span>
                  </div>
                  <div className="flex items-center justify-between mt-auto pt-4 border-t border-gray-100">
                    <span className="flex items-center gap-1.5 text-xs font-medium text-gray-500">
                      <BookOpen size={14} className="text-[#E65100]" />
                      Course #{course.id}
                    </span>
                    <Link
                      href={`/courses/${course.id}`}
                      className="text-sm font-semibold text-[#E65100] hover:text-[#BF360C] flex items-center gap-1.5 transition-colors"
                    >
                      Explore course <ArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* TOPICS SECTION                                                            */}
      {/* ========================================================================= */}
      <section className="py-8 md:py-14 bg-white">
        <div className="max-w-[1280px] mx-auto px-4 md:px-6">
          <h2 className="text-xl sm:text-2xl font-bold text-[#071A30] mb-8">Explore Topics</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {topics.map((topic) => (
              <Link
                key={topic.id}
                href={`/${topic.slug}`}
                className="relative rounded-2xl bg-gradient-to-br from-[#071A30] to-[#17466c] p-6 md:p-8 flex flex-col items-center justify-center text-center min-h-[160px] group hover:shadow-xl hover:scale-[1.02] transition-all duration-300 overflow-hidden"
              >
                {/* Subtle shimmer overlay on hover */}
                <div className="absolute inset-0 rounded-2xl bg-white opacity-0 group-hover:opacity-10 transition-opacity duration-300" />

                <h3 className="text-lg sm:text-xl font-bold text-white mb-4 drop-shadow-sm relative z-10">
                  {topic.name}
                </h3>

                {/* View more pill button */}
                <span className="relative z-10 inline-flex items-center gap-1.5 px-5 py-1.5 rounded-full border border-white/60 text-white text-sm font-normal bg-white/15 group-hover:bg-white/25 group-hover:border-white transition-all duration-200">
                  View more <ArrowRight size={14} />
                </span>
              </Link>
            ))}
            {topics.length === 0 && <p className="col-span-full text-sm text-gray-500">No active topics are available.</p>}
          </div>
        </div>
      </section>

      {/* Practical embedded systems learning paths */}
      <section className="py-10 md:py-16 bg-[#F9F9F9] border-y border-gray-100">
        <div className="max-w-[1280px] mx-auto px-4 md:px-6">
          <div className="max-w-2xl mb-8">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#E65100] mb-2">Learn by building</p>
            <h2 className="text-xl sm:text-2xl font-bold text-[#071A30]">Embedded systems, from first pin to connected project</h2>
            <p className="text-sm sm:text-base text-gray-600 mt-3 leading-relaxed">
              Start with the board and tools you have. Work through the fundamentals, then connect peripherals and put the pieces together in a real application.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              {
                number: '01',
                title: 'STM32 foundations',
                description: 'Get comfortable with GPIO, timers, interrupts, and the firmware workflow before moving on to communication and DMA.',
                tags: 'GPIO · Timers · UART',
                query: 'STM32',
                tone: 'border-blue-200 bg-blue-50/60',
              },
              {
                number: '02',
                title: 'ESP32 and connected devices',
                description: 'Bring sensors and interfaces together, then build toward Wi-Fi, Bluetooth, and useful device telemetry.',
                tags: 'Sensors · Wi-Fi · IoT',
                query: 'ESP32',
                tone: 'border-emerald-200 bg-emerald-50/60',
              },
              {
                number: '03',
                title: 'Electronics into firmware',
                description: 'Understand the circuit around your code: component behavior, signal paths, power, and how to validate a design.',
                tags: 'Circuits · PCB · Testing',
                query: 'MOSFET',
                tone: 'border-orange-200 bg-orange-50/60',
              },
            ].map((path) => (
              <Link
                key={path.number}
                href={`/tutorials?q=${encodeURIComponent(path.query)}`}
                className={`group rounded-xl border p-5 sm:p-6 ${path.tone} hover:shadow-md transition-shadow`}
              >
                <div className="flex items-center justify-between mb-5">
                  <span className="text-xs font-bold tracking-widest text-gray-500">PATH {path.number}</span>
                  <ArrowRight size={18} className="text-[#E65100] group-hover:translate-x-1 transition-transform" />
                </div>
                <h3 className="text-lg font-bold text-[#071A30]">{path.title}</h3>
                <p className="text-sm text-gray-600 leading-relaxed mt-2 min-h-[4.5rem]">{path.description}</p>
                <p className="text-xs font-normal text-gray-700 mt-4">{path.tags}</p>
                <span className="inline-block text-sm font-normal text-[#E65100] mt-5">Explore tutorials <ArrowRight size={14} className="inline ml-1" /></span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* LATEST TUTORIALS                                                          */}
      {/* ========================================================================= */}
      <section className="py-8 md:py-12 bg-[#F9F9F9]">
        <div className="max-w-[1280px] mx-auto px-4 md:px-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-xl sm:text-2xl font-bold text-[#071A30]">Latest Tutorials</h2>
            <Link
              href="/tutorials"
              className="text-sm font-normal text-[#E65100] hover:underline flex items-center gap-1"
            >
              View All <ArrowRight size={16} />
            </Link>
          </div>

          {/* Articles Grid */}
          {tutorialError ? (
            <p role="status" className="rounded-lg border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900">Tutorials are temporarily unavailable. Please try again shortly.</p>
          ) : tutorials.length === 0 ? (
            <p className="rounded-lg border border-gray-200 bg-gray-50 p-5 text-sm text-gray-600">No published tutorials are available yet.</p>
          ) : <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {tutorials.slice(0, 6).map((tutorial) => (
              <Link
                key={tutorial.id}
                href={`/tutorials/${tutorial.slug}`}
                className="bg-white border border-gray-200 rounded-lg hover:shadow-md hover:border-[#E65100] transition-all flex flex-col overflow-hidden"
              >
                {/* Article Thumbnail */}
                <div className="relative w-full h-40 sm:h-44 overflow-hidden">
                  <Image
                    src={tutorial.image}
                    alt={tutorial.title}
                    fill
                    unoptimized
                    sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="p-4 md:p-5 flex flex-col flex-1">
                  <span className="text-xs px-2 py-0.5 rounded-full font-normal self-start mb-3 bg-orange-100 text-orange-700">
                    {tutorial.category}
                  </span>
                  <h3 className="text-sm sm:text-base font-bold text-[#071A30] line-clamp-2 leading-snug mb-2">
                    {tutorial.title}
                  </h3>
                  <p className="text-sm text-gray-600 line-clamp-3 leading-relaxed flex-1">
                    {tutorial.excerpt}
                  </p>
                  <div className="flex items-center gap-2 text-xs text-gray-400 mt-4 pt-3 border-t border-gray-100">
                    <span>{tutorial.author}</span>
                    <span>•</span>
                    <span>{tutorial.date}</span>
                    <span>•</span>
                    <span>{tutorial.readTime}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>}
        </div>
      </section>

      {/* ========================================================================= */}
      {/* TAGS SECTION                                                              */}
      {/* ========================================================================= */}
      <section className="py-8 md:py-12 bg-white">
        <div className="max-w-[1280px] mx-auto px-4 md:px-6">
          <h2 className="text-xl sm:text-2xl font-bold text-[#071A30] mb-6">Popular Tags</h2>
          <div className="flex flex-wrap gap-2">
            {popularTags.map(({ label: tag }) => (
              <Link
                key={tag}
                href={`/tutorials?q=${encodeURIComponent(tag)}`}
                className="px-3 py-1.5 rounded-full bg-gray-100 text-gray-700 text-sm hover:bg-[#E65100] hover:text-white transition-colors cursor-pointer"
              >
                {tag}
              </Link>
            ))}
            {popularTags.length === 0 && <p className="text-sm text-gray-500">{tutorialError ? 'Tags are temporarily unavailable.' : 'Tags will appear when published tutorials include them.'}</p>}
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* NEWSLETTER SECTION                                                        */}
      {/* ========================================================================= */}
      <section className="py-8 md:py-12 bg-[#F5F5F5]">
        <div className="max-w-[1280px] mx-auto px-4 md:px-6 text-center">
          <h2 className="text-xl sm:text-2xl font-bold text-[#071A30] mb-3">
            Stay Updated with LogicEMB
          </h2>
          <p className="text-gray-600 text-sm mb-6 max-w-xl mx-auto">
            Get the latest tutorials, articles, and course updates delivered to your inbox every week.
          </p>
          <NewsletterForm />
        </div>
      </section>

    </div>
  )
}
