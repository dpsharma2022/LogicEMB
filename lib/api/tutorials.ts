import { apiRequest } from '@/lib/api-client'
import type { TutorialItem } from '@/lib/tutorials-data'

interface TutorialRecord {
  id: number
  slug: string
  title: string
  category: TutorialItem['category']
  category_color: string
  read_time: string
  author: string
  difficulty: TutorialItem['difficulty']
  image: string
  excerpt: string
  content: string
  tags: string[]
  key_takeaways: string[]
  is_published: boolean
  date: string
  created_at: string
  updated_at: string
  code_snippet: TutorialItem['codeSnippet'] | null
}

export type TutorialInput = Omit<TutorialItem, 'id' | 'date'> & { is_published: boolean }

function fromRecord(record: TutorialRecord): TutorialItem {
  return {
    id: String(record.id),
    slug: record.slug,
    title: record.title,
    category: record.category,
    categoryColor: record.category_color,
    readTime: record.read_time,
    date: record.date,
    author: record.author,
    difficulty: record.difficulty,
    image: record.image,
    excerpt: record.excerpt,
    content: record.content,
    tags: record.tags,
    keyTakeaways: record.key_takeaways,
    codeSnippet: record.code_snippet ?? undefined,
  }
}

function toRecord(input: TutorialInput) {
  return {
    title: input.title,
    slug: input.slug,
    category: input.category,
    category_color: input.categoryColor,
    read_time: input.readTime,
    author: input.author,
    difficulty: input.difficulty,
    image: input.image,
    excerpt: input.excerpt,
    content: input.content,
    tags: input.tags,
    key_takeaways: input.keyTakeaways,
    code_snippet: input.codeSnippet ?? null,
    is_published: input.is_published,
  }
}

export async function getPublishedTutorials(): Promise<TutorialItem[]> {
  const records = await apiRequest<TutorialRecord[]>('/tutorials/?limit=100', { cache: 'no-store' })
  return records.map(fromRecord)
}

export async function getPublishedTutorialBySlug(slug: string): Promise<TutorialItem> {
  const record = await apiRequest<TutorialRecord>(`/tutorials/by-slug/${encodeURIComponent(slug)}`, { cache: 'no-store' })
  return fromRecord(record)
}

export async function getAdminTutorials(token: string): Promise<(TutorialItem & { isPublished: boolean })[]> {
  const records = await apiRequest<TutorialRecord[]>('/tutorials/admin/all', { token })
  return records.map((record) => ({ ...fromRecord(record), isPublished: record.is_published }))
}

export async function createTutorial(input: TutorialInput, token: string): Promise<TutorialItem> {
  return fromRecord(await apiRequest<TutorialRecord>('/tutorials', {
    method: 'POST',
    body: JSON.stringify(toRecord(input)),
    token,
  }))
}

export async function updateTutorial(id: string, input: TutorialInput, token: string): Promise<TutorialItem> {
  return fromRecord(await apiRequest<TutorialRecord>(`/tutorials/${id}`, {
    method: 'PUT',
    body: JSON.stringify(toRecord(input)),
    token,
  }))
}

export async function deleteTutorialRecord(id: string, token: string): Promise<void> {
  await apiRequest<void>(`/tutorials/${id}`, { method: 'DELETE', token })
}
