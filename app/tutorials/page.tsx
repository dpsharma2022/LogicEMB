import TutorialsClient from '@/components/tutorials/TutorialsClient'
import { getPublishedTutorials } from '@/lib/api/tutorials'
import type { TutorialItem } from '@/lib/tutorials-data'

export default async function TutorialsPage({
  searchParams,
}: {
  searchParams: Record<string, string | string[] | undefined>
}) {
  const tutorials = await getPublishedTutorials().catch(() => [] as TutorialItem[])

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
