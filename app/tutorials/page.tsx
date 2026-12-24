import TutorialsClient from '@/components/tutorials/TutorialsClient'
import { BASE_URL } from '@/lib/api-client'
import type { TutorialItem } from '@/lib/tutorials-data'

export default async function TutorialsPage({
  searchParams,
}: {
  searchParams: Record<string, string | string[] | undefined>
}) {
  let tutorials: TutorialItem[] = []
  if (BASE_URL) {
    try {
      const response = await fetch(`${BASE_URL}/tutorials`, {
        next: { revalidate: 60 },
      })
      if (response.ok) tutorials = await response.json()
    } catch {
      tutorials = []
    }
  }

  const value = (key: string) => {
    const entry = searchParams[key]
    return Array.isArray(entry) ? entry[0] ?? '' : entry ?? ''
  }

  return (
    <TutorialsClient
      tutorials={tutorials}
      initialCategory={value('category') || 'All'}
      initialDifficulty={value('difficulty') || 'All Levels'}
      initialQuery={value('q')}
    />
  )
}
