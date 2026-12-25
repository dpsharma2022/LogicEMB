import { apiRequest } from '@/lib/api-client'

export interface CourseResponse {
  id: number
  title: string
  slug: string
  description: string | null
  thumbnail_url: string | null
  instructor_id: number
  category_id: number | null
  price: number
  is_published: boolean
  created_at: string
  updated_at: string
}

export interface ChapterResponse {
  id: number
  course_id: number
  title: string
  description: string | null
  order: number
  is_published: boolean
  created_at: string
}

export interface LessonResponse {
  id: number
  chapter_id: number
  title: string
  content: string | null
  video_url: string | null
  duration_minutes: number
  order: number
  is_free_preview: boolean
  is_published: boolean
  created_at: string
}

export interface ChapterCreate {
  title: string
  description?: string | null
  order: number
  is_published?: boolean
}

export interface LessonCreate {
  title: string
  content?: string | null
  video_url?: string | null
  duration_minutes?: number
  order: number
  is_free_preview?: boolean
  is_published?: boolean
}

export interface CourseCreate {
  title: string
  slug: string
  description?: string
  thumbnail_url?: string
  category_id?: number
  price?: number
}

export interface CourseUpdate {
  title?: string
  slug?: string
  description?: string
  thumbnail_url?: string
  category_id?: number | null
  price?: number
  is_published?: boolean
}

export async function getCourses(): Promise<CourseResponse[]> {
  return apiRequest<CourseResponse[]>('/courses')
}

export async function getCourseById(id: number): Promise<CourseResponse> {
  return apiRequest<CourseResponse>(`/courses/${id}`)
}

export async function createCourse(body: CourseCreate, token: string): Promise<CourseResponse> {
  return apiRequest<CourseResponse>('/courses', {
    method: 'POST',
    body: JSON.stringify(body),
    token,
  })
}

export async function updateCourse(
  id: number,
  body: CourseUpdate,
  token: string
): Promise<CourseResponse> {
  return apiRequest<CourseResponse>(`/courses/${id}`, {
    method: 'PUT',
    body: JSON.stringify(body),
    token,
  })
}

export async function deleteCourse(id: number, token: string): Promise<void> {
  return apiRequest<void>(`/courses/${id}`, {
    method: 'DELETE',
    token,
  })
}

export async function getChapters(courseId: number): Promise<ChapterResponse[]> {
  return apiRequest<ChapterResponse[]>(`/courses/${courseId}/chapters`)
}

export async function getLessons(chapterId: number): Promise<LessonResponse[]> {
  return apiRequest<LessonResponse[]>(`/chapters/${chapterId}/lessons`)
}

export async function createChapter(courseId: number, body: ChapterCreate, token: string): Promise<ChapterResponse> {
  return apiRequest<ChapterResponse>(`/courses/${courseId}/chapters/`, {
    method: 'POST', body: JSON.stringify(body), token,
  })
}

export async function createLesson(chapterId: number, body: LessonCreate, token: string): Promise<LessonResponse> {
  return apiRequest<LessonResponse>(`/chapters/${chapterId}/lessons/`, {
    method: 'POST', body: JSON.stringify(body), token,
  })
}

export async function updateChapter(id: number, body: Partial<ChapterCreate>, token: string): Promise<ChapterResponse> {
  return apiRequest<ChapterResponse>(`/chapters/${id}`, {
    method: 'PUT', body: JSON.stringify(body), token,
  })
}

export async function deleteChapter(id: number, token: string): Promise<void> {
  return apiRequest<void>(`/chapters/${id}`, { method: 'DELETE', token })
}
