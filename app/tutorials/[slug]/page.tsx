import { notFound } from 'next/navigation'
import TutorialDetailClient from '@/components/tutorials/TutorialDetailClient'
import { getPublishedTutorialBySlug, getPublishedTutorials } from '@/lib/api/tutorials'
import { ApiError } from '@/lib/api-client'
import type { TutorialItem } from '@/lib/tutorials-data'

export default async function TutorialPage({ params }: { params: { slug: string } }) {
  let tutorial: TutorialItem
  try {
    tutorial = await getPublishedTutorialBySlug(params.slug)
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound()
    throw error
  }
  const tutorials = await getPublishedTutorials().catch(() => [])

  return <TutorialDetailClient tutorial={tutorial} tutorials={tutorials.length ? tutorials : [tutorial]} />
}
