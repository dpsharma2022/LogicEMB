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
  return apiRequest<CategoryResponse[]>('/categories/?limit=100')
}

export async function getAdminCategories(token: string): Promise<CategoryResponse[]> {
  return apiRequest<CategoryResponse[]>('/categories/admin/all', { token })
}

export async function createCategory(body: Pick<CategoryResponse, 'name' | 'slug' | 'description'>, token: string): Promise<CategoryResponse> {
  return apiRequest<CategoryResponse>('/categories/', { method: 'POST', body: JSON.stringify(body), token })
}

export async function updateCategory(id: number, body: Partial<Pick<CategoryResponse, 'name' | 'slug' | 'description' | 'is_active'>>, token: string): Promise<CategoryResponse> {
  return apiRequest<CategoryResponse>(`/categories/${id}`, { method: 'PUT', body: JSON.stringify(body), token })
}

export async function deleteCategory(id: number, token: string): Promise<CategoryResponse> {
  return apiRequest<CategoryResponse>(`/categories/${id}`, { method: 'DELETE', token })
}
