import CoursesClient, { type Course } from '@/components/courses/CoursesClient'
import type { CategoryResponse } from '@/lib/api/categories'
import { BASE_URL } from '@/lib/api-client'

async function getPublicData<T>(path: string): Promise<T[]> {
  if (!BASE_URL) return []

  try {
    const response = await fetch(`${BASE_URL}${path}`, {
      next: { revalidate: 60 },
    })
    if (!response.ok) return []
    const data = await response.json()
    return Array.isArray(data) ? data : []
  } catch {
    return []
  }
}

export default async function CoursesPage({
  searchParams,
}: {
  searchParams: Record<string, string | string[] | undefined>
}) {
  const [courses, categories] = await Promise.all([
    getPublicData<Course>('/courses/'),
    getPublicData<CategoryResponse>('/categories'),
  ])

  const queryParam = searchParams.q
  const initialQuery = Array.isArray(queryParam) ? queryParam[0] ?? '' : queryParam ?? ''

  return <CoursesClient courses={courses} categories={categories} initialQuery={initialQuery} />
}
