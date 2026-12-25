import {
  createCourse,
  updateCourse,
  deleteCourse,
  type CourseResponse,
  type CourseCreate,
  type CourseUpdate,
  type ChapterResponse,
  type LessonResponse,
} from '@/lib/api/courses'
import { apiRequest } from '@/lib/api-client'

function getAdminToken(): string {
  if (typeof window === 'undefined') return ''
  // Use main auth token (admin users use same token)
  return localStorage.getItem('logicemb_token') ?? localStorage.getItem('admin_token') ?? ''
}

export async function adminGetCourses(): Promise<CourseResponse[]> {
  const token = getAdminToken()
  if (!token) throw new Error('Admin session expired. Please sign in again.')
  return apiRequest<CourseResponse[]>('/courses/admin/all', { token })
}

export interface AdminCourseChapter {
  chapter: ChapterResponse
  lessons: LessonResponse[]
}

export async function adminGetCourseContent(id: number): Promise<AdminCourseChapter[]> {
  const token = getAdminToken()
  if (!token) throw new Error('Admin session expired. Please sign in again.')
  const response = await apiRequest<{ chapters: AdminCourseChapter[] }>(`/courses/admin/${id}/content`, { token })
  return response.chapters
}

export interface AdminCurriculumInput {
  chapters: Array<{
    title: string
    description: string | null
    order: number
    is_published: boolean
    lessons: Array<{
      title: string
      video_url: string | null
      content?: string | null
      duration_minutes: number
      order: number
      is_free_preview: boolean
      is_published: boolean
    }>
  }>
}

export async function adminReplaceCourseCurriculum(id: number, body: AdminCurriculumInput): Promise<void> {
  const token = getAdminToken()
  if (!token) throw new Error('Admin session expired. Please sign in again.')
  await apiRequest(`/courses/admin/${id}/curriculum`, { method: 'PUT', body: JSON.stringify(body), token })
}

export async function adminCreateCourse(body: CourseCreate): Promise<CourseResponse> {
  const token = getAdminToken()
  return createCourse(body, token)
}

export async function adminUpdateCourse(id: number, body: CourseUpdate): Promise<CourseResponse> {
  const token = getAdminToken()
  return updateCourse(id, body, token)
}

export async function adminDeleteCourse(id: number): Promise<void> {
  const token = getAdminToken()
  return deleteCourse(id, token)
}
