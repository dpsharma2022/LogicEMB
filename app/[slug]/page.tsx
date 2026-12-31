import { notFound } from 'next/navigation'
import CategoryLearningPage from '@/components/content/CategoryLearningPage'
import { getCategories } from '@/lib/api/categories'

export default async function TopicPage({ params }: { params: { slug: string } }) {
  const topics = await getCategories().catch(() => [])
  const topic = topics.find((item) => item.slug === params.slug)
  if (!topic) notFound()

  return <CategoryLearningPage topic={topic} />
}
