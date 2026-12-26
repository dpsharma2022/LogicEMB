import Link from 'next/link'
import { ArrowRight, BookOpen, GraduationCap } from 'lucide-react'
import { BASE_URL } from '@/lib/api-client'
import { getPublishedTutorials } from '@/lib/api/tutorials'
import type { CourseResponse } from '@/lib/api/courses'
import type { CategoryResponse } from '@/lib/api/categories'
import type { TutorialItem } from '@/lib/tutorials-data'

interface Props {
  title: string
  description: string
  courseCategoryPattern: RegExp
  tutorialCategories: TutorialItem['category'][]
}

async function getList<T>(path: string): Promise<T[]> {
  if (!BASE_URL) return []
  try {
    const response = await fetch(`${BASE_URL}${path}`, { next: { revalidate: 60 } })
    return response.ok ? await response.json() : []
  } catch {
    return []
  }
}

export default async function CategoryLearningPage({ title, description, courseCategoryPattern, tutorialCategories }: Props) {
  const [allCourses, categories, allTutorials] = await Promise.all([
    getList<CourseResponse>('/courses/?limit=100'),
    getList<CategoryResponse>('/categories?limit=100'),
    getPublishedTutorials().catch(() => [] as TutorialItem[]),
  ])
  const matchingCategories = categories.filter((category) => courseCategoryPattern.test(category.name))
  const categoryIds = new Set(matchingCategories.map((category) => category.id))
  const courses = allCourses.filter((course) => course.category_id != null && categoryIds.has(course.category_id))
  const tutorials = allTutorials.filter((tutorial) => tutorialCategories.includes(tutorial.category))

  return (
    <main className="min-h-screen bg-[#FAFAFA]">
      <header className="bg-[#071A30] px-6 py-16 text-white">
        <div className="mx-auto max-w-6xl">
          <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-orange-300">LogicEMB Learning</p>
          <h1 className="text-3xl font-bold md:text-5xl">{title}</h1>
          <p className="mt-4 max-w-3xl text-base leading-7 text-gray-300">{description}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/courses" className="inline-flex items-center gap-2 rounded-lg bg-[#E65100] px-5 py-3 font-semibold text-white hover:bg-[#BF360C]">Explore courses <ArrowRight size={16} /></Link>
            <Link href="/tutorials" className="inline-flex items-center gap-2 rounded-lg border border-white/40 px-5 py-3 font-semibold text-white hover:bg-white/10">Browse tutorials <ArrowRight size={16} /></Link>
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-6 py-12">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div><h2 className="text-2xl font-bold text-[#071A30]">Courses</h2><p className="mt-1 text-sm text-gray-500">Published courses maintained in the admin panel.</p></div>
          <Link href="/courses" className="text-sm font-semibold text-[#E65100]">All courses</Link>
        </div>
        {courses.length ? <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {courses.map((course) => (
            <article key={course.id} className="flex flex-col rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
              <span className="text-xs font-semibold uppercase tracking-wide text-[#E65100]">{matchingCategories.find((item) => item.id === course.category_id)?.name}</span>
              <h3 className="mt-2 text-lg font-bold text-[#071A30]">{course.title}</h3>
              <p className="mt-2 line-clamp-3 flex-1 text-sm leading-6 text-gray-600">{course.description}</p>
              <div className="mt-5 flex items-center justify-between border-t border-gray-100 pt-4">
                <span className="font-bold text-[#071A30]">{course.price === 0 ? 'Free' : `Rs. ${Number(course.price).toLocaleString('en-IN')}`}</span>
                <Link href={`/courses/${course.id}`} className="inline-flex items-center gap-1 text-sm font-semibold text-[#E65100]">View course <ArrowRight size={15} /></Link>
              </div>
            </article>
          ))}
        </div> : <EmptyState icon="course" label="No published courses in this category yet." />}
      </section>

      <section className="border-t border-gray-200 bg-white px-6 py-12">
        <div className="mx-auto max-w-6xl">
          <div className="mb-6 flex items-end justify-between gap-4">
            <div><h2 className="text-2xl font-bold text-[#071A30]">Tutorials</h2><p className="mt-1 text-sm text-gray-500">Articles published from the admin tutorial editor.</p></div>
            <Link href="/tutorials" className="text-sm font-semibold text-[#E65100]">All tutorials</Link>
          </div>
          {tutorials.length ? <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {tutorials.map((tutorial) => (
              <Link key={tutorial.id} href={`/tutorials/${tutorial.slug}`} className="rounded-xl border border-gray-200 p-5 transition-shadow hover:shadow-md">
                <div className="flex items-center justify-between gap-3"><span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-700">{tutorial.category}</span><span className="text-xs text-gray-500">{tutorial.difficulty}</span></div>
                <h3 className="mt-4 line-clamp-2 text-lg font-bold text-[#071A30]">{tutorial.title}</h3>
                <p className="mt-2 line-clamp-3 text-sm leading-6 text-gray-600">{tutorial.excerpt}</p>
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-[#E65100]">Read tutorial <ArrowRight size={15} /></span>
              </Link>
            ))}
          </div> : <EmptyState icon="tutorial" label="No published tutorials in this category yet." />}
        </div>
      </section>
    </main>
  )
}

function EmptyState({ icon, label }: { icon: 'course' | 'tutorial'; label: string }) {
  const Icon = icon === 'course' ? GraduationCap : BookOpen
  return <div className="rounded-xl border border-dashed border-gray-300 bg-white px-6 py-12 text-center text-gray-600"><Icon className="mx-auto mb-3 text-gray-400" size={32} /><p>{label}</p></div>
}
