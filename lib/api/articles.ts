import { apiRequest } from '@/lib/api-client'

export interface ArticleResponse {
  id: number
  title: string
  slug: string
  content: string
  summary: string | null
  category_id: number | null
  author_id: number
  is_published: boolean
  created_at: string
  updated_at: string
}

export async function getArticles(): Promise<ArticleResponse[]> {
  return apiRequest<ArticleResponse[]>('/articles')
}

export async function getArticleById(id: number): Promise<ArticleResponse> {
  return apiRequest<ArticleResponse>(`/articles/${id}`)
}
