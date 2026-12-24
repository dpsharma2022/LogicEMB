'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { BookOpen, Code, Zap, ArrowRight, Terminal, Layers, Globe, Clock, BarChart3, MousePointer, Users } from 'lucide-react'
import { getPublishedTutorials } from '@/lib/api/tutorials'
import type { TutorialItem } from '@/lib/tutorials-data'

export default function JavaScriptPage() {
  const [jsTutorials, setJsTutorials] = useState<TutorialItem[]>([])

  useEffect(() => {
    let active = true
    getPublishedTutorials()
      .then((items) => {
        if (active) setJsTutorials(items.filter(t => t.category === 'JavaScript').slice(0, 6))
      })
      .catch((error) => console.error('Failed to load JavaScript tutorials', error))
    return () => { active = false }
  }, [])

  const topics = [
    { id: 1, title: 'JavaScript Basics', icon: BookOpen, lessons: 15, slug: 'basics' },
    { id: 2, title: 'ES6+ Features', icon: Zap, lessons: 12, slug: 'es6' },
    { id: 3, title: 'DOM Manipulation', icon: Globe, lessons: 10, slug: 'dom' },
    { id: 4, title: 'Async/Await & Promises', icon: Clock, lessons: 8, slug: 'async' },
    { id: 5, title: 'Array & Object Methods', icon: BarChart3, lessons: 14, slug: 'arrays' },
    { id: 6, title: 'Event Handling', icon: MousePointer, lessons: 9, slug: 'events' },
  ]

  const courses = [
    { id: 1, title: 'Complete JavaScript Course — From Basics to Advanced', lessons: 45, duration: '12 hours', level: 'All Levels', students: '15.3k' },
    { id: 2, title: 'JavaScript ES6+ Modern Features & Best Practices', lessons: 30, duration: '8 hours', level: 'Intermediate', students: '9.2k' },
    { id: 3, title: 'DOM Manipulation & Browser APIs Mastery', lessons: 25, duration: '6 hours', level: 'Beginner', students: '7.8k' },
  ]

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-[#F7DF1E] to-[#FFD700] py-16">
        <div className="max-w-[1280px] mx-auto px-6">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 bg-black/10 backdrop-blur-sm px-3 py-1 rounded-full text-sm font-semibold mb-4">
              <Terminal size={16} />
              <span>JavaScript Programming</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-[#071A30] mb-4">
              Master JavaScript — The Language of the Web
            </h1>
            <p className="text-lg text-gray-800 leading-relaxed">
              Learn modern JavaScript from fundamentals to advanced concepts. Master ES6+, async programming, DOM manipulation, and build dynamic web applications.
            </p>
          </div>
        </div>
      </section>

      {/* Topics Grid */}
      <section className="py-14 bg-[#F9F9F9]">
        <div className="max-w-[1280px] mx-auto px-6">
          <h2 className="text-2xl font-bold text-[#071A30] mb-8">JavaScript Topics</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {topics.map((topic) => {
              const IconComponent = topic.icon
              return (
                <Link
                  key={topic.id}
                  href={`/tutorials?category=JavaScript`}
                  className="bg-white p-6 rounded-xl border border-gray-200 hover:border-[#F7DF1E] hover:shadow-lg transition-all cursor-pointer group"
                >
                  <IconComponent size={40} className="text-[#F7DF1E] mb-3" />
                  <h3 className="text-lg font-bold text-[#071A30] mb-2 group-hover:text-[#E65100] transition-colors">
                    {topic.title}
                  </h3>
                  <p className="text-sm text-gray-600">{topic.lessons} lessons available</p>
                </Link>
              )
            })}
          </div>
        </div>
      </section>

      {/* Tutorials Section */}
      <section className="py-14 bg-white">
        <div className="max-w-[1280px] mx-auto px-6">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold text-[#071A30]">JavaScript Tutorials</h2>
            <Link href="/tutorials?category=JavaScript" className="text-sm font-medium text-[#E65100] hover:underline flex items-center gap-1">
              View All <ArrowRight size={16} />
            </Link>
          </div>
          
          {jsTutorials.length > 0 ? (
            <div className="space-y-4">
              {jsTutorials.map((tutorial) => (
                <Link
                  key={tutorial.id}
                  href={`/tutorials/${tutorial.slug}`}
                  className="block bg-white border border-gray-200 rounded-lg p-5 hover:border-[#F7DF1E] hover:shadow-md transition-all group"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-xs font-semibold text-[#F7DF1E] bg-[#F7DF1E]/10 px-2 py-0.5 rounded">
                          {tutorial.category}
                        </span>
                        <span className="text-xs text-gray-500">{tutorial.difficulty}</span>
                        <span className="text-xs text-gray-400">•</span>
                        <span className="text-xs text-gray-500">{tutorial.readTime}</span>
                      </div>
                      <h3 className="text-base font-semibold text-[#071A30] group-hover:text-[#E65100] transition-colors">
                        {tutorial.title}
                      </h3>
                      <p className="text-sm text-gray-600 mt-2 line-clamp-2">{tutorial.excerpt}</p>
                    </div>
                    <BookOpen className="text-gray-400 group-hover:text-[#E65100] transition-colors shrink-0" size={20} />
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <BookOpen size={48} className="mx-auto mb-3 text-gray-300" />
              <p>JavaScript tutorials coming soon!</p>
              <Link href="/tutorials" className="text-[#E65100] hover:underline mt-2 inline-block">
                Browse all tutorials
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Courses Section */}
      <section className="py-14 bg-[#F9F9F9]">
        <div className="max-w-[1280px] mx-auto px-6">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold text-[#071A30]">JavaScript Courses</h2>
            <Link href="/courses?category=JavaScript" className="text-sm font-medium text-[#E65100] hover:underline flex items-center gap-1">
              View All <ArrowRight size={16} />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.map((course) => (
              <Link
                key={course.id}
                href={`/courses?category=JavaScript`}
                className="bg-white border border-gray-200 rounded-xl overflow-hidden hover:shadow-xl transition-all group flex flex-col"
              >
                {/* Banner */}
                <div className="bg-gradient-to-br from-[#F7DF1E] to-[#FFD700] p-6 text-center shrink-0">
                  <Code size={48} className="mx-auto mb-3 text-[#071A30]" />
                  <h3 className="text-xl font-bold text-[#071A30]">JavaScript</h3>
                </div>

                {/* Body */}
                <div className="p-5 flex flex-col flex-1">
                  <h4 className="font-bold text-[#071A30] mb-3 leading-snug group-hover:text-[#E65100] transition-colors min-h-[3rem] line-clamp-2">
                    {course.title}
                  </h4>
                  <div className="space-y-2 text-sm text-gray-600 mb-4">
                    <div className="flex items-center gap-2">
                      <BookOpen size={16} className="text-gray-400" />
                      <span>{course.lessons} lessons</span>
                      <Clock size={16} className="text-gray-400 ml-2" />
                      <span>{course.duration}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <BarChart3 size={16} className="text-gray-400" />
                      <span>{course.level}</span>
                      <Users size={16} className="text-gray-400 ml-2" />
                      <span>{course.students}</span>
                    </div>
                  </div>
                  {/* Enroll button always at bottom */}
                  <div className="mt-auto">
                    <span className="block w-full bg-[#E65100] text-white py-2.5 rounded-lg font-semibold group-hover:bg-[#BF360C] transition-colors text-center">
                      Enroll Free
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
