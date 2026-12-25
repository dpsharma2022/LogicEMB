'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Plus, Trash2 } from 'lucide-react'
import {
  FormInput,
  FormTextarea,
  FormSelect,
  ImagePreview,
  FormSection,
} from '@/components/admin/FormComponents'
import { useToast } from '@/components/admin/Toast'
import { adminCreateCourse, adminUpdateCourse } from '@/lib/api/admin-courses'
import { getCategories, type CategoryResponse } from '@/lib/api/categories'
import { createChapter, createLesson } from '@/lib/api/courses'

interface CourseModule { title: string; duration: string; lessons: string[] }

export default function AddCoursePage() {
  const router = useRouter()
  const { showToast } = useToast()

  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    category: '',
    description: '',
    price: '0',
    image: '',
    syllabus: [] as CourseModule[],
  })

  const [errors, setErrors] = useState<Record<string, string>>({})
  const [submitting, setSubmitting] = useState(false)
  const [categories, setCategories] = useState<CategoryResponse[]>([])

  useEffect(() => {
    getCategories().then(setCategories).catch(() => showToast('Could not load course categories', 'error'))
  }, [showToast])

  const generateSlug = (title: string) => {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
  }

  const handleTitleChange = (title: string) => {
    setFormData((prev) => ({
      ...prev,
      title,
      slug: generateSlug(title),
    }))
  }

  const addModule = () => {
    setFormData((prev) => ({
      ...prev,
      syllabus: [
        ...prev.syllabus,
        {
          title: '',
          duration: '',
          lessons: [],
        },
      ],
    }))
  }

  const removeModule = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      syllabus: prev.syllabus.filter((_, i) => i !== index),
    }))
  }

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

    if (!validate()) {
      showToast('Please fix all errors', 'error')
      return
    }

    setSubmitting(true)
    try {
      const token = typeof window !== 'undefined'
        ? (localStorage.getItem('logicemb_token') ?? localStorage.getItem('admin_token') ?? '')
        : ''

      // 1. Create course
      const created = await adminCreateCourse({
        title: formData.title,
        slug: formData.slug,
        description: formData.description,
        thumbnail_url: formData.image || undefined,
        category_id: formData.category ? Number(formData.category) : undefined,
        price: Number(formData.price),
      })

      // 2. Create chapters + lessons
      for (let i = 0; i < formData.syllabus.length; i++) {
        const mod = formData.syllabus[i]
        if (!mod.title.trim()) continue

        const chapter = await createChapter(created.id, {
            title: mod.title,
            description: mod.duration || null,
            order: i + 1,
            is_published: true,
          }, token)

        // Create lessons for this chapter
        for (let j = 0; j < mod.lessons.length; j++) {
          const lessonLine = mod.lessons[j].trim()
          if (!lessonLine) continue
          // Format: "https://youtube.com/... | Lesson Title" or just "Lesson Title"
          let videoUrl: string | null = null
          let lessonTitle = lessonLine
          if (lessonLine.includes('|')) {
            const parts = lessonLine.split('|')
            const possibleUrl = parts[0].trim()
            if (possibleUrl.startsWith('http')) {
              videoUrl = possibleUrl
              lessonTitle = parts[1]?.trim() || `Lesson ${j + 1}`
            }
          }
          await createLesson(chapter.id, {
              title: lessonTitle,
              video_url: videoUrl,
              order: j + 1,
              is_published: true,
              is_free_preview: j === 0,
              duration_minutes: 0,
            }, token)
        }
      }

      // 3. Publish the course
      await adminUpdateCourse(created.id, { is_published: true })

      showToast('Course created and published!', 'success')
      router.push('/admin/courses')
    } catch (err) {
      console.error(err)
      showToast('Failed to create course. Make sure you are logged in as admin.', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-4xl mx-auto space-y-8">
      <FormSection title="Basic Information">
        <FormInput
          label="Course Title"
          value={formData.title}
          onChange={handleTitleChange}
          placeholder="e.g., PCB Design Fundamentals"
          required
          error={errors.title}
        />
        <FormInput
          label="Slug"
          value={formData.slug}
          onChange={(slug) => setFormData((prev) => ({ ...prev, slug }))}
          placeholder="pcb-design-fundamentals"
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
            error={errors.category}
          />
        </div>
        <FormTextarea
          label="Description"
          value={formData.description}
          onChange={(description) => setFormData((prev) => ({ ...prev, description }))}
          placeholder="Detailed course description..."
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
          imageUrl={formData.image}
          onChange={(image) => setFormData((prev) => ({ ...prev, image }))}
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
                placeholder="e.g., Introduction to PCB Design"
              />
              <FormInput
                label="Duration"
                value={module.duration}
                onChange={(duration) => updateModule(index, 'duration', duration)}
                placeholder="e.g., 2 hours"
              />
              <div>
                <label className="block text-sm font-normal text-gray-700 mb-1">Lessons (one per line — prefix with YouTube URL to add video)</label>
                <textarea
                  value={module.lessons.join('\n')}
                  onChange={(e) => updateModuleLessons(index, e.target.value)}
                  rows={5}
                  placeholder={'Introduction to PCB Design\nhttps://youtube.com/watch?v=... | Schematic Capture Basics\nComponents and Footprints'}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm font-mono focus:outline-none focus:border-[#E65100] focus:ring-2 focus:ring-orange-100"
                />
                <p className="text-xs text-gray-400 mt-1">Format: <code>Lesson Title</code> or <code>https://youtube.com/... | Lesson Title</code></p>
              </div>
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
          {submitting ? 'Creating...' : 'Create Course'}
        </button>
      </div>
    </form>
  )
}
