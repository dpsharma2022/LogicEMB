import { apiRequest } from '@/lib/api-client'

export interface CategoryResponse {
  id: number
  name: string
  slug: string
  description: string | null
  parent_id: number | null
  is_active: boolean
}

export async function getCategories(): Promise<CategoryResponse[]> {
  return apiRequest<CategoryResponse[]>('/categories')
}
