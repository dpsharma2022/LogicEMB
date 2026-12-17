'use client'

import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Save, Briefcase } from 'lucide-react'
import { getJob, updateJobPosting, type JobPostingUpdate } from '@/lib/api/careers'
import { useToast } from '@/components/admin/Toast'
import { FormInput, FormTextarea, FormSelect, FormSection } from '@/components/admin/FormComponents'

export default function EditCareerPage() {
  const router = useRouter()
  const params = useParams()
  const jobId = Number(params.id)
  const { showToast } = useToast()

  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [form, setForm] = useState<JobPostingUpdate & { title: string }>({
    title: '',
    department: '',
    location: '',
    type: '',
    experience: '',
    salary_range: '',
    description: '',
    requirements: '',
    responsibilities: '',
    is_active: true,
  })

  useEffect(() => {
    getJob(jobId)
      .then((job) => {
        setForm({
          title: job.title,
          department: job.department,
          location: job.location,
          type: job.type,
          experience: job.experience,
          salary_range: job.salary_range ?? '',
          description: job.description,
          requirements: job.requirements ?? '',
          responsibilities: job.responsibilities ?? '',
          is_active: job.is_active,
        })
      })
      .catch(() => showToast('Failed to load job posting', 'error'))
      .finally(() => setLoading(false))
  }, [jobId])

  const set = (key: keyof typeof form, value: string | boolean) =>
    setForm((prev) => ({ ...prev, [key]: value }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.title?.trim()) { showToast('Title is required', 'error'); return }
    if (!form.description?.trim()) { showToast('Description is required', 'error'); return }

    setSubmitting(true)
    try {
      await updateJobPosting(jobId, form)
      showToast('Job posting updated!', 'success')
      router.push('/admin/careers')
    } catch {
      showToast('Failed to update job posting', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto space-y-6 animate-pulse">
        <div className="h-8 bg-gray-200 rounded w-1/3" />
        <div className="h-96 bg-gray-200 rounded" />
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href="/admin/careers"
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
          <ArrowLeft size={18} className="text-gray-600" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-[#071A30] flex items-center gap-2">
            <Briefcase size={22} /> Edit Job Posting
          </h1>
          <p className="text-sm text-gray-500 mt-0.5">ID #{jobId}</p>
        </div>
      </div>

      {/* Basic Info */}
      <FormSection title="Basic Information">
        <FormInput
          label="Job Title"
          value={form.title ?? ''}
          onChange={(v) => set('title', v)}
          placeholder="e.g. Full Stack Developer"
          required
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormInput
            label="Department"
            value={form.department ?? ''}
            onChange={(v) => set('department', v)}
            placeholder="e.g. Engineering"
          />
          <FormInput
            label="Location"
            value={form.location ?? ''}
            onChange={(v) => set('location', v)}
            placeholder="e.g. Remote (India)"
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormSelect
            label="Job Type"
            value={form.type ?? ''}
            onChange={(v) => set('type', v)}
            options={[
              { value: 'Full-Time', label: 'Full-Time' },
              { value: 'Part-Time / Freelance', label: 'Part-Time / Freelance' },
              { value: 'Contract', label: 'Contract' },
              { value: 'Internship', label: 'Internship' },
            ]}
          />
          <FormInput
            label="Experience Required"
            value={form.experience ?? ''}
            onChange={(v) => set('experience', v)}
            placeholder="e.g. 2–4 years"
          />
        </div>
        <FormInput
          label="Salary Range"
          value={form.salary_range ?? ''}
          onChange={(v) => set('salary_range', v)}
          placeholder="e.g. ₹8–18 LPA"
        />
      </FormSection>

      {/* Description */}
      <FormSection title="Job Description">
        <FormTextarea
          label="Description"
          value={form.description ?? ''}
          onChange={(v) => set('description', v)}
          placeholder="Describe the role..."
          rows={5}
          required
        />
        <FormTextarea
          label="Requirements"
          value={form.requirements ?? ''}
          onChange={(v) => set('requirements', v)}
          placeholder="- Requirement 1&#10;- Requirement 2"
          rows={6}
        />
        <FormTextarea
          label="Responsibilities"
          value={form.responsibilities ?? ''}
          onChange={(v) => set('responsibilities', v)}
          placeholder="- Responsibility 1&#10;- Responsibility 2"
          rows={6}
        />
      </FormSection>

      {/* Status */}
      <FormSection title="Visibility">
        <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl border border-gray-200">
          <button
            type="button"
            onClick={() => set('is_active', !form.is_active)}
            className={`relative w-11 h-6 rounded-full transition-colors ${form.is_active ? 'bg-[#E65100]' : 'bg-gray-300'}`}
          >
            <span className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform ${form.is_active ? 'translate-x-6' : 'translate-x-1'}`} />
          </button>
          <div>
            <p className="text-sm font-semibold text-[#071A30]">
              {form.is_active ? 'Active — visible on careers page' : 'Inactive — hidden from careers page'}
            </p>
            <p className="text-xs text-gray-500">Toggle to show or hide this position</p>
          </div>
        </div>
      </FormSection>

      {/* Actions */}
      <div className="flex items-center justify-end gap-4 pt-4 border-t border-gray-200">
        <Link href="/admin/careers"
          className="px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-xl transition-colors">
          Cancel
        </Link>
        <button type="submit" disabled={submitting}
          className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#E65100] text-white text-sm font-semibold rounded-xl hover:bg-[#BF360C] transition-colors disabled:opacity-60">
          {submitting
            ? <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            : <Save size={16} />
          }
          {submitting ? 'Saving...' : 'Save Changes'}
        </button>
      </div>
    </form>
  )
}
