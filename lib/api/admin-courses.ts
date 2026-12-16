import {
  getCourses,
  createCourse,
  updateCourse,
  deleteCourse,
  type CourseResponse,
  type CourseCreate,
  type CourseUpdate,
} from '@/lib/api/courses'

function getAdminToken(): string {
  if (typeof window === 'undefined') return ''
  // Use main auth token (admin users use same token)
  return localStorage.getItem('logicemb_token') ?? localStorage.getItem('admin_token') ?? ''
}

export async function adminGetCourses(): Promise<CourseResponse[]> {
  return getCourses()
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
