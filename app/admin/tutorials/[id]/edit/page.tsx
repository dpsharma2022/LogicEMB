'use client'

import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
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
import { getAdminTutorials, updateTutorial, type TutorialInput } from '@/lib/api/tutorials'
import type { TutorialItem } from '@/lib/tutorials-data'
import { getCategories, createCategory, type CategoryResponse } from '@/lib/api/categories'

export default function EditTutorialPage() {
  const router = useRouter()
  const params = useParams()
  const { showToast } = useToast()
  const [loading, setLoading] = useState(true)
  const [formData, setFormData] = useState<TutorialItem | null>(null)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isPublished, setIsPublished] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [categories, setCategories] = useState<CategoryResponse[]>([])
  const [codeData, setCodeData] = useState({
    filename: '',
    language: '',
    code: '',
  })

  useEffect(() => {
    const tutorialId = Array.isArray(params.id) ? params.id[0] : params.id
    const load = async () => {
      try {
        const token = localStorage.getItem('logicemb_token')
        if (!token) throw new Error('Admin session expired. Please sign in again.')
        const [allTutorials, availableCategories] = await Promise.all([getAdminTutorials(token), getCategories()])
        setCategories(availableCategories)
        const tutorial = allTutorials.find((item) => item.id === tutorialId)
        if (tutorial) {
          setFormData(tutorial)
          setIsPublished(tutorial.isPublished)
          if (tutorial.codeSnippet) {
            setCodeData({
              filename: tutorial.codeSnippet.filename,
              language: tutorial.codeSnippet.language,
              code: tutorial.codeSnippet.code,
            })
          }
        }
      } catch (error) {
        showToast(error instanceof Error ? error.message : 'Could not load tutorial', 'error')
      } finally {
        setLoading(false)
      }
    }
    void load()
  }, [params.id, showToast])

  const handleCreateCategory = async (name: string) => {
    const token = localStorage.getItem('logicemb_token')
    if (!token) {
      showToast('Admin session expired. Please sign in again.', 'error')
      throw new Error('Admin session expired. Please sign in again.')
    }
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
    try {
      await createCategory({ name, slug, description: null }, token)
      setCategories(await getCategories())
      setFormData((prev) => (prev ? { ...prev, category: name } : prev))
      showToast(`Category "${name}" created`, 'success')
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) {
        const latest = await getCategories().catch(() => categories)
        setCategories(latest)
        const existing = latest.find((topic) => topic.name.toLowerCase() === name.toLowerCase())
        const chosen = existing?.name ?? name
        setFormData((prev) => (prev ? { ...prev, category: chosen } : prev))
        showToast(`Category "${chosen}" already exists — selected it`, 'info')
        return
      }
      showToast(error instanceof Error ? error.message : 'Could not create category', 'error')
      throw error
    }
  }

  const validate = () => {
    if (!formData) return false
    const newErrors: Record<string, string> = {}

    if (!formData.title) newErrors.title = 'Title is required'
    if (!formData.excerpt) newErrors.excerpt = 'Excerpt is required'
    if (formData.content.trim().length < 20) newErrors.content = 'Add at least 20 characters of tutorial content'
    if (!formData.image) newErrors.image = 'Image URL is required'

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData || !validate()) {
      showToast('Please fix all errors', 'error')
      return
    }

    const updatedTutorial: TutorialInput = {
      slug: formData.slug,
      title: formData.title,
      category: formData.category,
      categoryColor: formData.categoryColor,
      readTime: formData.readTime,
      author: formData.author,
      difficulty: formData.difficulty,
      image: formData.image,
      excerpt: formData.excerpt,
      content: formData.content,
      tags: formData.tags,
      keyTakeaways: formData.keyTakeaways,
      codeSnippet:
        codeData.filename && codeData.language && codeData.code
          ? {
              filename: codeData.filename,
              language: codeData.language,
              code: codeData.code,
            }
          : undefined,
      is_published: isPublished,
    }

    try {
      setSubmitting(true)
      const token = localStorage.getItem('logicemb_token')
      if (!token) throw new Error('Admin session expired. Please sign in again.')
      await updateTutorial(formData.id, updatedTutorial, token)
      showToast(isPublished ? 'Tutorial published successfully' : 'Tutorial saved as draft', 'success')
      router.push('/admin/tutorials')
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Could not update tutorial', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return <div className="text-center py-12">Loading...</div>
  }

  if (!formData) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600">Tutorial not found</p>
        <button
          onClick={() => router.push('/admin/tutorials')}
          className="mt-4 text-[#E65100] hover:underline"
        >
          Back to Tutorials
        </button>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-4xl mx-auto space-y-8">
      <FormSection title="Basic Information">
        <FormInput
          label="Tutorial Title"
          value={formData.title}
          onChange={(title) => setFormData({ ...formData, title })}
          required
          error={errors.title}
        />
        <FormInput
          label="Slug"
          value={formData.slug}
          onChange={(slug) => setFormData({ ...formData, slug })}
          required
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormSelect
            label="Category"
            value={formData.category}
            onChange={(category) => setFormData({ ...formData, category })}
            options={Array.from(new Set([...categories.map((topic) => topic.name), formData.category])).map((name) => ({ value: name, label: name }))}
            required
            onCreateOption={handleCreateCategory}
          />
          <FormSelect
            label="Difficulty"
            value={formData.difficulty}
            onChange={(difficulty) => setFormData({ ...formData, difficulty: difficulty as 'Beginner' | 'Intermediate' | 'Advanced' })}
            options={[
              { value: 'Beginner', label: 'Beginner' },
              { value: 'Intermediate', label: 'Intermediate' },
              { value: 'Advanced', label: 'Advanced' },
            ]}
            required
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormInput
            label="Read Time"
            value={formData.readTime}
            onChange={(readTime) => setFormData({ ...formData, readTime })}
            required
          />
          <FormInput
            label="Author"
            value={formData.author}
            onChange={(author) => setFormData({ ...formData, author })}
          />
        </div>
        <FormTextarea
          label="Excerpt"
          value={formData.excerpt}
          onChange={(excerpt) => setFormData({ ...formData, excerpt })}
          required
          rows={3}
          error={errors.excerpt}
        />
      </FormSection>

      <FormSection title="Media">
        <ImagePreview
          label="Tutorial Image"
          imageUrl={formData.image}
          onChange={(image) => setFormData({ ...formData, image })}
          required
        />
      </FormSection>

      <FormSection title="Content">
        <FormTextarea
          label="Tutorial Content"
          value={formData.content}
          onChange={(content) => setFormData({ ...formData, content })}
          placeholder="Write the full tutorial content. Use plain text and line breaks for sections."
          required
          rows={14}
          error={errors.content}
        />
        <TagInput
          label="Tags"
          tags={formData.tags}
          onChange={(tags) => setFormData({ ...formData, tags })}
        />
        <TagInput
          label="Key Takeaways"
          tags={formData.keyTakeaways}
          onChange={(keyTakeaways) => setFormData({ ...formData, keyTakeaways })}
        />
      </FormSection>

      <FormSection title="Publishing">
        <label className="flex items-start gap-3 text-sm text-gray-700">
          <input
            type="checkbox"
            checked={isPublished}
            onChange={(event) => setIsPublished(event.target.checked)}
            className="mt-0.5 h-4 w-4 accent-[#E65100]"
          />
          <span><strong className="block text-gray-900">Publish tutorial</strong>Published tutorials are visible to visitors.</span>
        </label>
      </FormSection>

      <FormSection title="Code Snippet (Optional)">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormInput
            label="Filename"
            value={codeData.filename}
            onChange={(filename) => setCodeData((prev) => ({ ...prev, filename }))}
          />
          <FormInput
            label="Language"
            value={codeData.language}
            onChange={(language) => setCodeData((prev) => ({ ...prev, language }))}
          />
        </div>
        <FormTextarea
          label="Code"
          value={codeData.code}
          onChange={(code) => setCodeData((prev) => ({ ...prev, code }))}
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
          {submitting ? 'Saving...' : 'Save Changes'}
        </button>
      </div>
    </form>
  )
}
