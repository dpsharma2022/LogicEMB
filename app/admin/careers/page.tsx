'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { 
  Briefcase, 
  Plus, 
  Edit, 
  Trash2, 
  Users, 
  Eye, 
  Calendar,
  MapPin,
  Clock,
  CheckCircle,
  XCircle
} from 'lucide-react'
import { getJobsAdmin, deleteJobPosting, getApplicationsByJob, JobPosting } from '@/lib/api/careers'
import { ApiError } from '@/lib/api-client'

export default function AdminCareersPage() {
  const [jobs, setJobs] = useState<JobPosting[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showActiveOnly, setShowActiveOnly] = useState(false)
  const [applicationCounts, setApplicationCounts] = useState<Record<number, number>>({})

  const loadJobs = async () => {
    try {
      setLoading(true)
      setError(null)
      const jobs = await getJobsAdmin(showActiveOnly)
      setJobs(jobs)

      // Load application counts for each job
      const counts: Record<number, number> = {}
      for (const job of jobs) {
        try {
          const applications = await getApplicationsByJob(job.id)
          counts[job.id] = applications.length
        } catch {
          counts[job.id] = 0
        }
      }
      setApplicationCounts(counts)
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message)
      } else {
        setError('Failed to load job postings')
      }
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadJobs()
  }, [showActiveOnly])

  const handleDelete = async (jobId: number, title: string) => {
    if (!confirm(`Are you sure you want to delete "${title}"?`)) return

    try {
      await deleteJobPosting(jobId)
      await loadJobs()
    } catch (err) {
      if (err instanceof ApiError) {
        alert(err.message)
      } else {
        alert('Failed to delete job posting')
      }
    }
  }

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="h-64 bg-gray-200 rounded"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-[#071A30] flex items-center gap-2">
            <Briefcase size={28} />
            Career Management
          </h1>
          <p className="text-gray-600 mt-1">Manage job postings and applications</p>
        </div>
        <Link
          href="/admin/careers/add"
          className="flex items-center gap-2 px-4 py-2 bg-[#E65100] text-white rounded-lg hover:bg-[#BF360C] transition-colors"
        >
          <Plus size={20} />
          Add Job Posting
        </Link>
      </div>

      {/* Error */}
      {error && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-800">{error}</p>
        </div>
      )}

      {/* Filter */}
      <div className="mb-4 flex items-center gap-4">
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={showActiveOnly}
            onChange={(e) => setShowActiveOnly(e.target.checked)}
            className="w-4 h-4 text-[#E65100] border-gray-300 rounded focus:ring-[#E65100]"
          />
          <span className="text-sm text-gray-700">Show active jobs only</span>
        </label>
        <Link
          href="/admin/careers/applications"
          className="ml-auto flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Users size={20} />
          View All Applications
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Jobs</p>
              <p className="text-2xl font-bold text-[#071A30]">{jobs.length}</p>
            </div>
            <Briefcase className="text-[#E65100]" size={32} />
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Active Jobs</p>
              <p className="text-2xl font-bold text-green-600">
                {jobs.filter((j) => j.is_active).length}
              </p>
            </div>
            <CheckCircle className="text-green-600" size={32} />
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Applications</p>
              <p className="text-2xl font-bold text-blue-600">
                {Object.values(applicationCounts).reduce((sum, count) => sum + count, 0)}
              </p>
            </div>
            <Users className="text-blue-600" size={32} />
          </div>
        </div>
      </div>

      {/* Job List */}
      {jobs.length === 0 ? (
        <div className="bg-white p-12 rounded-lg border border-gray-200 text-center">
          <Briefcase className="mx-auto text-gray-400 mb-4" size={48} />
          <p className="text-gray-600 mb-4">No job postings found</p>
          <Link
            href="/admin/careers/add"
            className="inline-flex items-center gap-2 px-4 py-2 bg-[#E65100] text-white rounded-lg hover:bg-[#BF360C] transition-colors"
          >
            <Plus size={20} />
            Create First Job Posting
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {jobs.map((job) => (
            <div
              key={job.id}
              className="bg-white p-6 rounded-lg border border-gray-200 hover:border-[#E65100] transition-all"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-xl font-bold text-[#071A30]">{job.title}</h3>
                    {job.is_active ? (
                      <span className="px-2 py-1 bg-green-100 text-green-800 text-xs font-semibold rounded">
                        Active
                      </span>
                    ) : (
                      <span className="px-2 py-1 bg-gray-100 text-gray-800 text-xs font-semibold rounded">
                        Inactive
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-4 text-sm text-gray-600 mb-3">
                    <span className="flex items-center gap-1">
                      <Briefcase size={14} />
                      {job.department}
                    </span>
                    <span className="flex items-center gap-1">
                      <MapPin size={14} />
                      {job.location}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock size={14} />
                      {job.type}
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar size={14} />
                      {job.experience}
                    </span>
                  </div>
                  <p className="text-gray-600 leading-relaxed line-clamp-2">{job.description}</p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Users size={16} />
                  <span>
                    {applicationCounts[job.id] || 0} application{applicationCounts[job.id] !== 1 ? 's' : ''}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Link
                    href={`/admin/careers/${job.id}/applications`}
                    className="flex items-center gap-1 px-3 py-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                  >
                    <Eye size={16} />
                    <span className="text-sm">Applications</span>
                  </Link>
                  <Link
                    href={`/admin/careers/${job.id}/edit`}
                    className="flex items-center gap-1 px-3 py-1.5 text-[#E65100] hover:bg-orange-50 rounded-lg transition-colors"
                  >
                    <Edit size={16} />
                    <span className="text-sm">Edit</span>
                  </Link>
                  <button
                    onClick={() => handleDelete(job.id, job.title)}
                    className="flex items-center gap-1 px-3 py-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <Trash2 size={16} />
                    <span className="text-sm">Delete</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
