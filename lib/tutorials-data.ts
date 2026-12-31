export interface TutorialItem {
  id: string
  slug: string
  title: string
  category: string
  categoryColor: string
  readTime: string
  date: string
  author: string
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced'
  image: string
  excerpt: string
  content: string
  tags: string[]
  keyTakeaways: string[]
  codeSnippet?: {
    code: string
    language: string
    filename: string
  }
}
