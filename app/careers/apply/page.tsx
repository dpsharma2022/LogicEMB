'use client'

import { FormEvent, Suspense, useEffect, useState } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { ArrowLeft, CheckCircle2, Send } from 'lucide-react'
import { ApiError } from '@/lib/api-client'
import { applyForJob, getJob, type JobApplicationCreate, type JobPosting } from '@/lib/api/careers'

function ApplyForm() {
  const searchParams = useSearchParams()
  const jobId = Number(searchParams.get('jobId'))
  const [job, setJob] = useState<JobPosting | null>(null)
  const [loadingJob, setLoadingJob] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [submitted, setSubmitted] = useState(false)

  useEffect(() => {
    if (!Number.isInteger(jobId) || jobId <= 0) {
      setLoadingJob(false)
      return
    }

    getJob(jobId)
      .then(setJob)
      .catch(() => setError('This position could not be found or is no longer available.'))
      .finally(() => setLoadingJob(false))
  }, [jobId])

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!job) return

    const form = new FormData(event.currentTarget)
    const years = String(form.get('years_of_experience') ?? '').trim()
    const application: JobApplicationCreate = {
      job_posting_id: job.id,
      full_name: String(form.get('full_name') ?? '').trim(),
      email: String(form.get('email') ?? '').trim(),
      phone: String(form.get('phone') ?? '').trim() || undefined,
      resume_url: String(form.get('resume_url') ?? '').trim() || undefined,
      cover_letter: String(form.get('cover_letter') ?? '').trim() || undefined,
      linkedin_url: String(form.get('linkedin_url') ?? '').trim() || undefined,
      portfolio_url: String(form.get('portfolio_url') ?? '').trim() || undefined,
      years_of_experience: years ? Number(years) : undefined,
      current_location: String(form.get('current_location') ?? '').trim() || undefined,
    }

    setSubmitting(true)
    setError('')
    try {
      await applyForJob(job.id, application)
      setSubmitted(true)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not submit your application. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="min-h-screen bg-[#F5F7FA] px-4 py-10">
      <div className="mx-auto max-w-2xl">
        <Link href="/careers#openings" className="mb-6 inline-flex items-center gap-2 text-sm text-gray-600 hover:text-[#E65100]">
          <ArrowLeft size={16} /> Back to open positions
        </Link>

        <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
          {loadingJob ? (
            <p className="py-12 text-center text-gray-500">Loading position...</p>
          ) : submitted ? (
            <div className="py-8 text-center">
              <CheckCircle2 className="mx-auto mb-4 text-green-600" size={48} />
              <h1 className="text-2xl font-bold text-[#071A30]">Application submitted</h1>
              <p className="mt-2 text-gray-600">Thanks for applying for {job?.title}. Our team will review your application.</p>
              <Link href="/careers" className="mt-6 inline-flex rounded-lg bg-[#E65100] px-5 py-3 font-semibold text-white hover:bg-[#BF360C]">
                Return to careers
              </Link>
            </div>
          ) : !job ? (
            <div className="py-8 text-center">
              <h1 className="text-2xl font-bold text-[#071A30]">Position unavailable</h1>
              <p className="mt-2 text-gray-600">{error || 'Choose an open position from the careers page to apply.'}</p>
            </div>
          ) : (
            <>
              <p className="text-sm font-semibold uppercase tracking-wide text-[#E65100]">Job application</p>
              <h1 className="mt-2 text-2xl font-bold text-[#071A30]">{job.title}</h1>
              <p className="mt-1 text-sm text-gray-500">{job.department} · {job.location} · {job.type}</p>

              <form onSubmit={handleSubmit} className="mt-7 space-y-5">
                {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}

                <div className="grid gap-5 sm:grid-cols-2">
                  <label className="text-sm font-medium text-gray-700">Full name *
                    <input name="full_name" required maxLength={200} autoComplete="name" className="mt-1.5 w-full rounded-lg border border-gray-300 px-3 py-2.5" />
                  </label>
                  <label className="text-sm font-medium text-gray-700">Email *
                    <input name="email" type="email" required autoComplete="email" className="mt-1.5 w-full rounded-lg border border-gray-300 px-3 py-2.5" />
                  </label>
                  <label className="text-sm font-medium text-gray-700">Phone
                    <input name="phone" type="tel" maxLength={20} autoComplete="tel" className="mt-1.5 w-full rounded-lg border border-gray-300 px-3 py-2.5" />
                  </label>
                  <label className="text-sm font-medium text-gray-700">Current location
                    <input name="current_location" maxLength={100} autoComplete="address-level2" className="mt-1.5 w-full rounded-lg border border-gray-300 px-3 py-2.5" />
                  </label>
                  <label className="text-sm font-medium text-gray-700">Years of experience
                    <input name="years_of_experience" type="number" min={0} step={1} className="mt-1.5 w-full rounded-lg border border-gray-300 px-3 py-2.5" />
                  </label>
                  <label className="text-sm font-medium text-gray-700">Resume link
                    <input name="resume_url" type="url" maxLength={500} placeholder="https://..." className="mt-1.5 w-full rounded-lg border border-gray-300 px-3 py-2.5" />
                  </label>
                  <label className="text-sm font-medium text-gray-700">LinkedIn profile
                    <input name="linkedin_url" type="url" maxLength={500} placeholder="https://linkedin.com/in/..." className="mt-1.5 w-full rounded-lg border border-gray-300 px-3 py-2.5" />
                  </label>
                  <label className="text-sm font-medium text-gray-700">Portfolio
                    <input name="portfolio_url" type="url" maxLength={500} placeholder="https://..." className="mt-1.5 w-full rounded-lg border border-gray-300 px-3 py-2.5" />
                  </label>
                </div>

                <label className="block text-sm font-medium text-gray-700">Cover letter
                  <textarea name="cover_letter" rows={5} className="mt-1.5 w-full rounded-lg border border-gray-300 px-3 py-2.5" />
                </label>

                <button type="submit" disabled={submitting} className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#E65100] px-5 py-3 font-semibold text-white hover:bg-[#BF360C] disabled:cursor-wait disabled:opacity-60">
                  <Send size={17} /> {submitting ? 'Submitting...' : 'Submit application'}
                </button>
              </form>
            </>
          )}
        </section>
      </div>
    </main>
  )
}

export default function ApplyPage() {
  return <Suspense fallback={<main className="min-h-screen bg-[#F5F7FA] p-10 text-center text-gray-500">Loading application...</main>}><ApplyForm /></Suspense>
}
