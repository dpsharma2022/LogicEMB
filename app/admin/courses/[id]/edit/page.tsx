'use client'

import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { Plus, Trash2 } from 'lucide-react'
import {
  FormInput,
  FormTextarea,
  FormSelect,
  ImagePreview,
  FormSection,
} from '@/components/admin/FormComponents'
import { useToast } from '@/components/admin/Toast'
import { adminGetCourses, adminGetCourseContent, adminReplaceCourseCurriculum, adminUpdateCourse } from '@/lib/api/admin-courses'
import { getCategories, type CategoryResponse } from '@/lib/api/categories'

interface CourseModule {
  id?: number
  title: string
  duration: string
  lessons: string[]
  lessonIds?: number[]
  lessonIdsByText?: Record<string, number>
}

export default function EditCoursePage() {
  const router = useRouter()
  const params = useParams()
  const { showToast } = useToast()
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [categories, setCategories] = useState<CategoryResponse[]>([])

  // API-driven fields
  const [courseId, setCourseId] = useState<number | null>(null)
  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    description: '',
    price: '0',
    thumbnail_url: '',
    is_published: false,
    category: '',
    syllabus: [] as CourseModule[],
  })

  const [errors, setErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    getCategories().then(setCategories).catch(() => showToast('Could not load course categories', 'error'))
    const rawId = params.id as string
    const numericId = Number(rawId)
    if (isNaN(numericId)) {
      setNotFound(true)
      setLoading(false)
      return
    }

    Promise.all([adminGetCourses(), adminGetCourseContent(numericId)])
      .then(([courses, chapters]) => {
        const course = courses.find((c) => c.id === numericId)
        if (course) {
          setCourseId(course.id)
          setFormData((prev) => ({
            ...prev,
            title: course.title,
            slug: course.slug,
            description: course.description ?? '',
            price: String(course.price ?? 0),
            thumbnail_url: course.thumbnail_url ?? '',
            is_published: course.is_published,
            category: course.category_id == null ? '' : String(course.category_id),
            syllabus: chapters.map(({ chapter, lessons }) => {
              const lessonLines = lessons.map((lesson) => lesson.video_url
                ? `${lesson.video_url} | ${lesson.title}`
                : lesson.title)
              return {
                id: chapter.id,
                title: chapter.title,
                duration: chapter.description ?? '',
                lessons: lessonLines,
                lessonIds: lessons.map((lesson) => lesson.id),
                lessonIdsByText: Object.fromEntries(lessonLines.map((line, index) => [line, lessons[index].id])),
              }
            }),
          }))
        } else {
          setNotFound(true)
        }
      })
      .catch(() => {
        showToast('Failed to load course', 'error')
        setNotFound(true)
      })
      .finally(() => setLoading(false))
  }, [params.id]) // eslint-disable-line react-hooks/exhaustive-deps

  const updateModule = (index: number, field: keyof CourseModule, value: string | string[]) => {
    setFormData((prev) => ({
      ...prev,
      syllabus: prev.syllabus.map((module, i) =>
        i === index ? { ...module, [field]: value } : module
      ),
    }))
  }

  const updateModuleLessons = (index: number, lessonsText: string) => {
    const lessons = lessonsText.split('\n').filter((line) => line.trim())
    updateModule(index, 'lessons', lessons)
  }

  const addModule = () => {
    setFormData((prev) => ({
      ...prev,
      syllabus: [
        ...prev.syllabus,
        { title: '', duration: '', lessons: [] },
      ],
    }))
  }

  const removeModule = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      syllabus: prev.syllabus.filter((_, i) => i !== index),
    }))
  }

  const validate = () => {
    const newErrors: Record<string, string> = {}
    if (formData.title.trim().length < 3) newErrors.title = 'Title must be at least 3 characters'
    if (formData.slug.trim().length < 3) newErrors.slug = 'Slug must be at least 3 characters'
    if (!formData.description.trim()) newErrors.description = 'Description is required'
    if (!Number.isFinite(Number(formData.price)) || Number(formData.price) < 0) newErrors.price = 'Enter a valid price (0 or more)'
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validate() || courseId === null) {
      showToast('Please fix all errors', 'error')
      return
    }

    setSubmitting(true)
    try {
      await adminUpdateCourse(courseId, {
        title: formData.title,
        slug: formData.slug,
        description: formData.description,
        price: Number(formData.price),
        thumbnail_url: formData.thumbnail_url || undefined,
        category_id: formData.category ? Number(formData.category) : null,
        is_published: formData.is_published,
      })
      const token = localStorage.getItem('logicemb_token')
      if (!token) throw new Error('Admin session expired. Please sign in again.')
      await adminReplaceCourseCurriculum(courseId, {
        chapters: formData.syllabus.filter((module) => module.title.trim()).map((module, index) => ({
          id: module.id,
          title: module.title.trim(),
          description: module.duration.trim() || null,
          order: index + 1,
          is_published: true,
          lessons: module.lessons.map((line, lessonIndex) => {
            const [candidateUrl, ...titleParts] = line.split('|')
            const hasVideo = titleParts.length > 0 && /^https?:\/\//i.test(candidateUrl.trim())
            return {
              id: module.lessonIdsByText?.[line] ?? (module.lessons.length === module.lessonIds?.length ? module.lessonIds?.[lessonIndex] : undefined),
              title: hasVideo ? (titleParts.join('|').trim() || `Lesson ${lessonIndex + 1}`) : line.trim(),
              video_url: hasVideo ? candidateUrl.trim() : null,
              duration_minutes: 0,
              order: lessonIndex + 1,
              is_free_preview: lessonIndex === 0,
              is_published: true,
            }
          }).filter((lesson) => lesson.title.length >= 3),
        })),
      })
      showToast('Course updated successfully', 'success')
      router.push('/admin/courses')
    } catch {
      showToast('Failed to update course', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return <div className="text-center py-12">Loading...</div>
  }

  if (notFound) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600">Course not found</p>
        <button
          onClick={() => router.push('/admin/courses')}
          className="mt-4 text-[#E65100] hover:underline"
        >
          Back to Courses
        </button>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-4xl mx-auto space-y-8">
      <FormSection title="Basic Information">
        <FormInput
          label="Course Title"
          value={formData.title}
          onChange={(title) => setFormData((prev) => ({ ...prev, title }))}
          required
          error={errors.title}
        />
        <FormInput
          label="Slug"
          value={formData.slug}
          onChange={(slug) => setFormData((prev) => ({ ...prev, slug }))}
          required
          error={errors.slug}
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormSelect
            label="Category"
            value={formData.category}
            onChange={(category) => setFormData((prev) => ({ ...prev, category }))}
            options={[
              { value: '', label: 'Uncategorized' },
              ...categories.map((category) => ({ value: String(category.id), label: category.name })),
            ]}
          />
        </div>
        <FormTextarea
          label="Description"
          value={formData.description}
          onChange={(description) => setFormData((prev) => ({ ...prev, description }))}
          required
          rows={4}
          error={errors.description}
        />
      </FormSection>

      <FormSection title="Course Details">
        <FormInput label="Course Fee (Rs.)" type="number" value={formData.price}
          onChange={(price) => setFormData((prev) => ({ ...prev, price }))}
          placeholder="0 for free course" error={errors.price} />
      </FormSection>

      <FormSection title="Media">
        <ImagePreview
          label="Course Image"
          imageUrl={formData.thumbnail_url}
          onChange={(thumbnail_url) => setFormData((prev) => ({ ...prev, thumbnail_url }))}
        />
      </FormSection>

      <FormSection title="Syllabus">
        <div className="space-y-4">
          {formData.syllabus.map((module, index) => (
            <div key={index} className="p-4 border border-gray-300 rounded-lg space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-gray-900">Module {index + 1}</h4>
                <button
                  type="button"
                  onClick={() => removeModule(index)}
                  className="p-2 text-red-600 hover:bg-red-50 rounded transition-colors"
                >
                  <Trash2 size={16} />
                </button>
              </div>
              <FormInput
                label="Module Title"
                value={module.title}
                onChange={(title) => updateModule(index, 'title', title)}
              />
              <FormInput
                label="Duration"
                value={module.duration}
                onChange={(duration) => updateModule(index, 'duration', duration)}
              />
              <FormTextarea
                label="Lessons (one per line)"
                value={module.lessons.join('\n')}
                onChange={(text) => updateModuleLessons(index, text)}
                rows={4}
              />
            </div>
          ))}
          <button
            type="button"
            onClick={addModule}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-600 hover:border-[#E65100] hover:text-[#E65100] transition-colors"
          >
            <Plus size={20} />
            Add Module
          </button>
        </div>
      </FormSection>

      {/* Submit */}
      <div className="flex items-center justify-end gap-4 pt-6 border-t">
        <button
          type="button"
          onClick={() => router.back()}
          className="px-6 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={submitting}
          className="px-6 py-2 bg-[#E65100] text-white rounded-lg hover:bg-[#BF360C] transition-colors font-normal disabled:opacity-60"
        >
          {submitting ? 'Saving...' : 'Update Course'}
        </button>
      </div>
    </form>
  )
}
