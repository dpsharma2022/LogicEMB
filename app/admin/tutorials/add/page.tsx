'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  FormInput,
  FormTextarea,
  FormSelect,
  TagInput,
  ImagePreview,
  FormSection,
} from '@/components/admin/FormComponents'
import { useToast } from '@/components/admin/Toast'
import { ApiError } from '@/lib/api-client'
import { createTutorial, type TutorialInput } from '@/lib/api/tutorials'
import type { TutorialItem } from '@/lib/tutorials-data'
import { getCategories, createCategory, type CategoryResponse } from '@/lib/api/categories'

export default function AddTutorialPage() {
  const router = useRouter()
  const { showToast } = useToast()

  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    category: '',
    categoryColor: 'bg-blue-100 text-blue-800 border-blue-200',
    readTime: '',
    author: 'LogicEMB Hardware Lab',
    difficulty: '' as 'Beginner' | 'Intermediate' | 'Advanced' | '',
    image: '',
    excerpt: '',
    content: '',
    tags: [] as string[],
    keyTakeaways: [] as string[],
    codeFilename: '',
    codeLanguage: '',
    codeSnippet: '',
    isPublished: false,
  })

  const [errors, setErrors] = useState<Record<string, string>>({})
  const [submitting, setSubmitting] = useState(false)
  const [categories, setCategories] = useState<CategoryResponse[]>([])

  useEffect(() => {
    getCategories().then(setCategories).catch((error) => showToast(error instanceof Error ? error.message : 'Could not load topics', 'error'))
  }, [showToast])

  const generateSlug = (title: string) => {
    return title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
  }

  const handleTitleChange = (title: string) => {
    setFormData((prev) => ({
      ...prev,
      title,
      slug: generateSlug(title),
    }))
  }

  const handleCreateCategory = async (name: string) => {
    const token = localStorage.getItem('logicemb_token')
    if (!token) {
      showToast('Admin session expired. Please sign in again.', 'error')
      throw new Error('Admin session expired. Please sign in again.')
    }
    const slug = generateSlug(name)
    try {
      await createCategory({ name, slug, description: null }, token)
      setCategories(await getCategories())
      setFormData((prev) => ({ ...prev, category: name }))
      showToast(`Category "${name}" created`, 'success')
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) {
        const latest = await getCategories().catch(() => categories)
        setCategories(latest)
        const existing = latest.find((topic) => topic.name.toLowerCase() === name.toLowerCase())
        const chosen = existing?.name ?? name
        setFormData((prev) => ({ ...prev, category: chosen }))
        showToast(`Category "${chosen}" already exists — selected it`, 'info')
        return
      }
      showToast(error instanceof Error ? error.message : 'Could not create category', 'error')
      throw error
    }
  }

  const validate = () => {
    const newErrors: Record<string, string> = {}

    if (!formData.title) newErrors.title = 'Title is required'
    if (!formData.slug) newErrors.slug = 'Slug is required'
    if (!formData.category) newErrors.category = 'Category is required'
    if (!formData.difficulty) newErrors.difficulty = 'Difficulty is required'
    if (!formData.readTime) newErrors.readTime = 'Read time is required'
    if (!formData.excerpt) newErrors.excerpt = 'Excerpt is required'
    if (formData.content.trim().length < 20) newErrors.content = 'Add at least 20 characters of tutorial content'
    if (!formData.image) newErrors.image = 'Image URL is required'

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validate()) {
      showToast('Please fix all errors', 'error')
      return
    }

    const newTutorial: TutorialInput = {
      slug: formData.slug,
      title: formData.title,
      category: formData.category,
      categoryColor: formData.categoryColor,
      readTime: formData.readTime,
      author: formData.author,
      difficulty: formData.difficulty as 'Beginner' | 'Intermediate' | 'Advanced',
      image: formData.image,
      excerpt: formData.excerpt,
      content: formData.content,
      tags: formData.tags,
      keyTakeaways: formData.keyTakeaways,
      codeSnippet:
        formData.codeFilename && formData.codeLanguage && formData.codeSnippet
          ? {
              filename: formData.codeFilename,
              language: formData.codeLanguage,
              code: formData.codeSnippet,
            }
          : undefined,
      is_published: formData.isPublished,
    }

    try {
      setSubmitting(true)
      const token = localStorage.getItem('logicemb_token')
      if (!token) throw new Error('Admin session expired. Please sign in again.')
      await createTutorial(newTutorial, token)
      showToast(formData.isPublished ? 'Tutorial published successfully' : 'Tutorial saved as draft', 'success')
      router.push('/admin/tutorials')
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Could not save tutorial', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-4xl mx-auto space-y-8">
      <FormSection title="Basic Information">
        <FormInput
          label="Tutorial Title"
          value={formData.title}
          onChange={handleTitleChange}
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
            options={categories.map((topic) => ({ value: topic.name, label: topic.name }))}
            required
            error={errors.category}
            onCreateOption={handleCreateCategory}
          />
          <FormSelect
            label="Difficulty"
            value={formData.difficulty}
            onChange={(difficulty) => setFormData((prev) => ({ ...prev, difficulty: difficulty as 'Beginner' | 'Intermediate' | 'Advanced' }))}
            options={[
              { value: 'Beginner', label: 'Beginner' },
              { value: 'Intermediate', label: 'Intermediate' },
              { value: 'Advanced', label: 'Advanced' },
            ]}
            required
            error={errors.difficulty}
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormInput
            label="Read Time"
            value={formData.readTime}
            onChange={(readTime) => setFormData((prev) => ({ ...prev, readTime }))}
            placeholder="e.g., 9 min read"
            required
            error={errors.readTime}
          />
          <FormInput
            label="Author"
            value={formData.author}
            onChange={(author) => setFormData((prev) => ({ ...prev, author }))}
          />
        </div>
        <FormTextarea
          label="Excerpt"
          value={formData.excerpt}
          onChange={(excerpt) => setFormData((prev) => ({ ...prev, excerpt }))}
          placeholder="Short description of the tutorial..."
          required
          rows={3}
          error={errors.excerpt}
        />
      </FormSection>

      <FormSection title="Media">
        <ImagePreview
          label="Tutorial Image"
          imageUrl={formData.image}
          onChange={(image) => setFormData((prev) => ({ ...prev, image }))}
          required
        />
      </FormSection>

      <FormSection title="Content">
        <FormTextarea
          label="Tutorial Content"
          value={formData.content}
          onChange={(content) => setFormData((prev) => ({ ...prev, content }))}
          placeholder="Write the full tutorial content. Use plain text and line breaks for sections."
          required
          rows={14}
          error={errors.content}
        />
        <TagInput
          label="Tags"
          tags={formData.tags}
          onChange={(tags) => setFormData((prev) => ({ ...prev, tags }))}
          placeholder="Add tag and press Enter"
        />
        <TagInput
          label="Key Takeaways"
          tags={formData.keyTakeaways}
          onChange={(keyTakeaways) => setFormData((prev) => ({ ...prev, keyTakeaways }))}
          placeholder="Add takeaway and press Enter"
        />
      </FormSection>

      <FormSection title="Publishing">
        <label className="flex items-start gap-3 text-sm text-gray-700">
          <input
            type="checkbox"
            checked={formData.isPublished}
            onChange={(event) => setFormData((prev) => ({ ...prev, isPublished: event.target.checked }))}
            className="mt-0.5 h-4 w-4 accent-[#E65100]"
          />
          <span><strong className="block text-gray-900">Publish tutorial</strong>Published tutorials are visible to visitors. Leave unchecked to save as a draft.</span>
        </label>
      </FormSection>

      <FormSection title="Code Snippet (Optional)">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormInput
            label="Filename"
            value={formData.codeFilename}
            onChange={(codeFilename) => setFormData((prev) => ({ ...prev, codeFilename }))}
            placeholder="e.g., example.c"
          />
          <FormInput
            label="Language"
            value={formData.codeLanguage}
            onChange={(codeLanguage) => setFormData((prev) => ({ ...prev, codeLanguage }))}
            placeholder="e.g., c, python, javascript"
          />
        </div>
        <FormTextarea
          label="Code"
          value={formData.codeSnippet}
          onChange={(codeSnippet) => setFormData((prev) => ({ ...prev, codeSnippet }))}
          placeholder="Paste code here..."
          rows={10}
        />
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
          className="px-6 py-2 bg-[#E65100] text-white rounded-lg hover:bg-[#BF360C] transition-colors font-normal"
        >
          {submitting ? 'Saving...' : formData.isPublished ? 'Publish Tutorial' : 'Save Draft'}
        </button>
      </div>
    </form>
  )
}
