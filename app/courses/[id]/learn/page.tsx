'use client'

import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'
import {
  PlayCircle, CheckCircle2, ChevronDown, ChevronRight,
  BookOpen, Clock, ArrowLeft, FileText, Code, Lock
} from 'lucide-react'
import { useAuth } from '@/lib/contexts/auth-context'
import { apiRequest } from '@/lib/api-client'
import { getChapters, getLessons, ChapterResponse, LessonResponse } from '@/lib/api/courses'

interface CourseInfo {
  id: number
  title: string
  description: string | null
}

interface LessonWithChapter extends LessonResponse {
  chapterTitle: string
  chapterOrder: number
}

function getYouTubeId(url: string): string | null {
  const match = url.match(
    /(?:youtube\.com\/(?:[^/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?/\s]{11})/
  )
  return match ? match[1] : null
}

export default function CourseLearnPage() {
  const { user, token, isLoading } = useAuth()
  const router = useRouter()
  const params = useParams()
  const courseId = Number(params.id)

  const [course, setCourse] = useState<CourseInfo | null>(null)
  const [chapters, setChapters] = useState<ChapterResponse[]>([])
  const [lessonsMap, setLessonsMap] = useState<Record<number, LessonResponse[]>>({})
  const [openChapters, setOpenChapters] = useState<number[]>([])
  const [activeLesson, setActiveLesson] = useState<LessonWithChapter | null>(null)
  const [loading, setLoading] = useState(true)
  const [enrolled, setEnrolled] = useState(false)

  // Auth check
  useEffect(() => {
    if (!isLoading && (!user || !token)) {
      router.push(`/login?redirect=/courses/${courseId}/learn`)
    }
  }, [isLoading, user, token, router, courseId])

  // Load course + chapters + lessons
  useEffect(() => {
    if (!user || !token || !courseId) return

    const load = async () => {
      try {
        // Check enrollment
        const enrollCheck = await apiRequest<{ data: { enrolled: boolean } }>(
          `/enrollments/${courseId}/status`,
          { token }
        )
        if (!enrollCheck.data.enrolled) {
          router.push(`/courses/${courseId}/enroll`)
          return
        }
        setEnrolled(true)

        // Load course info
        const courseData = await apiRequest<CourseInfo>(`/courses/${courseId}`)
        setCourse(courseData)

        // Load chapters
        const chapterData = await getChapters(courseId)
        setChapters(chapterData)
        setOpenChapters([chapterData[0]?.id])

        // Load all lessons in parallel
        const lessonEntries = await Promise.all(
          chapterData.map(async (ch) => {
            try {
              const lessons = await getLessons(ch.id)
              return [ch.id, lessons] as [number, LessonResponse[]]
            } catch {
              return [ch.id, []] as [number, LessonResponse[]]
            }
          })
        )
        const map: Record<number, LessonResponse[]> = Object.fromEntries(lessonEntries)
        setLessonsMap(map)

        // Auto-select first lesson
        const firstChapter = chapterData[0]
        if (firstChapter && map[firstChapter.id]?.length > 0) {
          const first = map[firstChapter.id][0]
          setActiveLesson({
            ...first,
            chapterTitle: firstChapter.title,
            chapterOrder: firstChapter.order,
          })
        }
      } catch (err) {
        console.error('Failed to load course content', err)
      } finally {
        setLoading(false)
      }
    }

    load()
  }, [user, token, courseId, router])

  const toggleChapter = (id: number) => {
    setOpenChapters((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    )
  }

  const selectLesson = (lesson: LessonResponse, chapter: ChapterResponse) => {
    setActiveLesson({ ...lesson, chapterTitle: chapter.title, chapterOrder: chapter.order })
  }

  const totalLessons = Object.values(lessonsMap).reduce((s, l) => s + l.length, 0)
  const totalMinutes = Object.values(lessonsMap)
    .flat()
    .reduce((s, l) => s + (l.duration_minutes || 0), 0)

  if (isLoading || loading) {
    return (
      <div className="min-h-screen bg-[#071A30] flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-[#E65100] border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!user || !enrolled) return null

  return (
    <div className="min-h-screen bg-[#0d1117] flex flex-col">
      {/* Top bar */}
      <div className="bg-[#071A30] border-b border-gray-800 px-4 py-3 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <Link href="/my-courses"
            className="flex items-center gap-1.5 text-gray-400 hover:text-white transition-colors text-sm shrink-0">
            <ArrowLeft size={15} /> My Courses
          </Link>
          <span className="text-gray-600">|</span>
          <h1 className="text-white font-semibold text-sm truncate">{course?.title}</h1>
        </div>
        <div className="text-xs text-gray-400 shrink-0">
          {totalLessons} lessons · {Math.round(totalMinutes / 60)}h {totalMinutes % 60}m
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden" style={{ height: 'calc(100vh - 57px)' }}>

        {/* Sidebar — course content */}
        <div className="w-80 bg-[#161b22] border-r border-gray-800 flex flex-col shrink-0 overflow-y-auto hidden lg:flex">
          <div className="px-4 py-4 border-b border-gray-800">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Course Content</p>
            <p className="text-xs text-gray-500 mt-1">{chapters.length} sections · {totalLessons} lessons</p>
          </div>

          <div className="flex-1">
            {chapters.map((chapter) => {
              const lessons = lessonsMap[chapter.id] ?? []
              const isOpen = openChapters.includes(chapter.id)

              return (
                <div key={chapter.id} className="border-b border-gray-800">
                  <button
                    onClick={() => toggleChapter(chapter.id)}
                    className="w-full flex items-center justify-between px-4 py-3 hover:bg-white/5 transition-colors text-left"
                  >
                    <div className="flex items-start gap-2 flex-1 min-w-0">
                      <span className="text-xs font-bold text-gray-500 mt-0.5 shrink-0">
                        {String(chapter.order).padStart(2, '0')}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-gray-200 leading-snug">{chapter.title}</p>
                        <p className="text-xs text-gray-500 mt-0.5">{lessons.length} lessons</p>
                      </div>
                    </div>
                    {isOpen
                      ? <ChevronDown size={15} className="text-gray-500 shrink-0 ml-2" />
                      : <ChevronRight size={15} className="text-gray-500 shrink-0 ml-2" />
                    }
                  </button>

                  {isOpen && (
                    <div className="bg-black/20">
                      {lessons.map((lesson, idx) => {
                        const isActive = activeLesson?.id === lesson.id
                        return (
                          <button
                            key={lesson.id}
                            onClick={() => selectLesson(lesson, chapter)}
                            className={`w-full flex items-start gap-3 px-4 py-3 text-left transition-colors border-l-2 ${
                              isActive
                                ? 'bg-orange-500/10 border-[#E65100]'
                                : 'border-transparent hover:bg-white/5'
                            }`}
                          >
                            <div className="mt-0.5 shrink-0">
                              {lesson.video_url ? (
                                <PlayCircle size={15} className={isActive ? 'text-[#E65100]' : 'text-gray-500'} />
                              ) : (
                                <FileText size={15} className={isActive ? 'text-[#E65100]' : 'text-gray-500'} />
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className={`text-xs leading-snug ${isActive ? 'text-white font-medium' : 'text-gray-400'}`}>
                                {lesson.title}
                              </p>
                              {lesson.duration_minutes > 0 && (
                                <p className="text-xs text-gray-600 mt-0.5 flex items-center gap-1">
                                  <Clock size={10} /> {lesson.duration_minutes}m
                                </p>
                              )}
                            </div>
                          </button>
                        )
                      })}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>

        {/* Main content */}
        <div className="flex-1 overflow-y-auto">
          {activeLesson ? (
            <div className="max-w-4xl mx-auto px-4 py-6">

              {/* Video player */}
              {activeLesson.video_url && getYouTubeId(activeLesson.video_url) ? (
                <div className="relative w-full mb-6 rounded-2xl overflow-hidden shadow-2xl bg-black"
                  style={{ paddingBottom: '56.25%' }}>
                  <iframe
                    className="absolute inset-0 w-full h-full"
                    src={`https://www.youtube.com/embed/${getYouTubeId(activeLesson.video_url)}?rel=0&modestbranding=1`}
                    title={activeLesson.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              ) : (
                <div className="w-full mb-6 rounded-2xl bg-[#161b22] border border-gray-800 flex items-center justify-center"
                  style={{ height: '240px' }}>
                  <div className="text-center">
                    <FileText size={40} className="text-gray-600 mx-auto mb-3" />
                    <p className="text-gray-500 text-sm">Reading material</p>
                  </div>
                </div>
              )}

              {/* Lesson header */}
              <div className="mb-6">
                <div className="flex items-center gap-2 text-xs text-gray-500 mb-2">
                  <span>Section {activeLesson.chapterOrder}</span>
                  <span>·</span>
                  <span>{activeLesson.chapterTitle}</span>
                  {activeLesson.duration_minutes > 0 && (
                    <>
                      <span>·</span>
                      <span className="flex items-center gap-1">
                        <Clock size={11} /> {activeLesson.duration_minutes} min
                      </span>
                    </>
                  )}
                </div>
                <h2 className="text-xl font-bold text-white">{activeLesson.title}</h2>
              </div>

              {/* Lesson content */}
              {activeLesson.content ? (
                <div className="bg-[#161b22] border border-gray-800 rounded-2xl p-6 prose prose-invert max-w-none">
                  <pre className="whitespace-pre-wrap text-gray-300 text-sm leading-relaxed font-sans">
                    {activeLesson.content}
                  </pre>
                </div>
              ) : !activeLesson.video_url ? (
                <div className="bg-[#161b22] border border-gray-800 rounded-2xl p-8 text-center">
                  <BookOpen size={36} className="text-gray-600 mx-auto mb-3" />
                  <p className="text-gray-400 text-sm">No content available for this lesson yet.</p>
                </div>
              ) : null}

              {/* Navigation */}
              <div className="flex items-center justify-between mt-8 pt-6 border-t border-gray-800">
                {/* Prev lesson */}
                {(() => {
                  const allLessons = chapters.flatMap((ch) =>
                    (lessonsMap[ch.id] ?? []).map((l) => ({ ...l, chapter: ch }))
                  )
                  const idx = allLessons.findIndex((l) => l.id === activeLesson.id)
                  const prev = allLessons[idx - 1]
                  const next = allLessons[idx + 1]
                  return (
                    <>
                      {prev ? (
                        <button
                          onClick={() => selectLesson(prev, prev.chapter)}
                          className="flex items-center gap-2 text-sm text-gray-400 hover:text-white transition-colors"
                        >
                          <ArrowLeft size={15} />
                          <span className="hidden sm:inline">Previous: </span>
                          <span className="text-white truncate max-w-[200px]">{prev.title}</span>
                        </button>
                      ) : <div />}

                      {next ? (
                        <button
                          onClick={() => selectLesson(next, next.chapter)}
                          className="flex items-center gap-2 text-sm bg-[#E65100] text-white px-4 py-2 rounded-xl hover:bg-[#BF360C] transition-colors"
                        >
                          <span className="hidden sm:inline">Next: </span>
                          <span className="truncate max-w-[200px]">{next.title}</span>
                          <ChevronRight size={15} />
                        </button>
                      ) : (
                        <Link href={`/certificate/${courseId}`}
                          className="flex items-center gap-2 text-sm bg-green-600 text-white px-4 py-2 rounded-xl hover:bg-green-700 transition-colors">
                          <CheckCircle2 size={15} />
                          Complete Course
                        </Link>
                      )}
                    </>
                  )
                })()}
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <BookOpen size={48} className="text-gray-600 mx-auto mb-4" />
                <p className="text-gray-400">Select a lesson to start learning</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
