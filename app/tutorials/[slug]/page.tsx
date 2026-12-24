import { notFound } from 'next/navigation'
import TutorialDetailClient from '@/components/tutorials/TutorialDetailClient'
import { BASE_URL } from '@/lib/api-client'
import type { TutorialItem } from '@/lib/tutorials-data'

async function fetchTutorials(): Promise<TutorialItem[]> {
  if (!BASE_URL) return []
  try {
    const response = await fetch(`${BASE_URL}/tutorials`, { next: { revalidate: 60 } })
    return response.ok ? await response.json() : []
  } catch {
    return []
  }
}

export default async function TutorialPage({ params }: { params: { slug: string } }) {
  if (!BASE_URL) notFound()

  const [response, tutorials] = await Promise.all([
    fetch(`${BASE_URL}/tutorials/by-slug/${encodeURIComponent(params.slug)}`, {
      next: { revalidate: 60 },
    }),
    fetchTutorials(),
  ])
  if (response.status === 404) notFound()
  if (!response.ok) throw new Error('Tutorial request failed')
  const tutorial: TutorialItem = await response.json()

  return <TutorialDetailClient tutorial={tutorial} tutorials={tutorials.length ? tutorials : [tutorial]} />
}
