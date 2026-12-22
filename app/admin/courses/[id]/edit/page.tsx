'use client'

import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { Plus, Trash2 } from 'lucide-react'
import {
  FormInput,
  FormTextarea,
  FormSelect,
  TagInput,
  ImagePreview,
  FormSection,
} from '@/components/admin/FormComponents'
import { useToast } from '@/components/admin/Toast'
import { adminGetCourses, adminUpdateCourse } from '@/lib/api/admin-courses'
import type { CourseModule } from '@/lib/admin/data-manager'

export default function EditCoursePage() {
  const router = useRouter()
  const params = useParams()
  const { showToast } = useToast()
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  // API-driven fields
  const [courseId, setCourseId] = useState<number | null>(null)
  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    description: '',
    price: '0',
    thumbnail_url: '',
    is_published: false,
    // Frontend-only display fields (not persisted to backend)
    category: '',
    level: '' as 'Beginner' | 'Intermediate' | 'Advanced' | '',
    duration: '',
    instructor: '',
    instructorRole: '',
    badge: 'FREE COURSE' as 'FREE COURSE' | 'SELF PACED',
    enrolled: '',
    bannerGradient: '',
    bannerTitle: '',
    bannerSubtitle: '',
    bannerAccent: '',
    prerequisites: [] as string[],
    whatYouWillLearn: [] as string[],
    syllabus: [] as CourseModule[],
  })

  const [errors, setErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    const rawId = params.id as string
    const numericId = Number(rawId)
    if (isNaN(numericId)) {
      setNotFound(true)
      setLoading(false)
      return
    }

    adminGetCourses()
      .then((courses) => {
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
    if (!formData.title) newErrors.title = 'Title is required'
    if (!formData.slug) newErrors.slug = 'Slug is required'
    if (!formData.description) newErrors.description = 'Description is required'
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
        is_published: formData.is_published,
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
              { value: 'PCB Design', label: 'PCB Design' },
              { value: 'Embedded Systems', label: 'Embedded Systems' },
              { value: 'Python', label: 'Python' },
              { value: 'Electronics', label: 'Electronics' },
              { value: 'Microcontrollers', label: 'Microcontrollers' },
              { value: 'IoT', label: 'IoT' },
            ]}
          />
          <FormSelect
            label="Level"
            value={formData.level}
            onChange={(level) =>
              setFormData((prev) => ({
                ...prev,
                level: level as 'Beginner' | 'Intermediate' | 'Advanced' | '',
              }))
            }
            options={[
              { value: 'Beginner', label: 'Beginner' },
              { value: 'Intermediate', label: 'Intermediate' },
              { value: 'Advanced', label: 'Advanced' },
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
        <FormInput label="Course Fee (₹)" type="number" value={formData.price}
          onChange={(price) => setFormData((prev) => ({ ...prev, price }))}
          placeholder="0 for free course" error={errors.price} />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormInput
            label="Duration"
            value={formData.duration}
            onChange={(duration) => setFormData((prev) => ({ ...prev, duration }))}
          />
          <FormInput
            label="Instructor"
            value={formData.instructor}
            onChange={(instructor) => setFormData((prev) => ({ ...prev, instructor }))}
          />
        </div>
        <FormInput
          label="Instructor Role"
          value={formData.instructorRole}
          onChange={(instructorRole) => setFormData((prev) => ({ ...prev, instructorRole }))}
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormSelect
            label="Badge"
            value={formData.badge}
            onChange={(badge) =>
              setFormData((prev) => ({
                ...prev,
                badge: badge as 'FREE COURSE' | 'SELF PACED',
              }))
            }
            options={[
              { value: 'FREE COURSE', label: 'Free Course' },
              { value: 'SELF PACED', label: 'Self Paced' },
            ]}
          />
          <FormInput
            label="Enrolled"
            value={formData.enrolled}
            onChange={(enrolled) => setFormData((prev) => ({ ...prev, enrolled }))}
          />
        </div>
      </FormSection>

      <FormSection title="Media">
        <ImagePreview
          label="Course Image"
          imageUrl={formData.thumbnail_url}
          onChange={(thumbnail_url) => setFormData((prev) => ({ ...prev, thumbnail_url }))}
        />
      </FormSection>

      <FormSection title="Learning Objectives">
        <TagInput
          label="Prerequisites"
          tags={formData.prerequisites}
          onChange={(prerequisites) => setFormData((prev) => ({ ...prev, prerequisites }))}
        />
        <TagInput
          label="What You Will Learn"
          tags={formData.whatYouWillLearn}
          onChange={(whatYouWillLearn) => setFormData((prev) => ({ ...prev, whatYouWillLearn }))}
        />
      </FormSection>

      <FormSection title="Syllabus">
        <div className="space-y-4">
          {formData.syllabus.map((module, index) => (
            <div key={index} className="p-4 border border-gray-300 rounded-lg space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-semibold text-gray-900">Module {index + 1}</h4>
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
          className="px-6 py-2 bg-[#E65100] text-white rounded-lg hover:bg-[#BF360C] transition-colors font-medium disabled:opacity-60"
        >
          {submitting ? 'Saving...' : 'Update Course'}
        </button>
      </div>
    </form>
  )
}
