'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import {
  ArrowLeft, Users, Mail, Phone, Linkedin, Globe,
  Calendar, Briefcase, ExternalLink, Eye, ChevronDown,
  CheckCircle, XCircle, Clock
} from 'lucide-react'
import {
  getJob, getApplicationsByJob, updateApplication,
  type JobPosting, type JobApplication
} from '@/lib/api/careers'
import { ApiError } from '@/lib/api-client'
import { useToast } from '@/components/admin/Toast'

const STATUS_OPTIONS = ['pending', 'reviewing', 'interview', 'rejected', 'accepted'] as const
type AppStatus = typeof STATUS_OPTIONS[number]

const STATUS_STYLES: Record<AppStatus, string> = {
  pending:   'bg-yellow-50 text-yellow-700 border-yellow-200',
  reviewing: 'bg-blue-50 text-blue-700 border-blue-200',
  interview: 'bg-purple-50 text-purple-700 border-purple-200',
  rejected:  'bg-red-50 text-red-600 border-red-200',
  accepted:  'bg-green-50 text-green-700 border-green-200',
}

export default function JobApplicationsPage() {
  const params = useParams()
  const jobId = Number(params.id)
  const { showToast } = useToast()

  const [job, setJob] = useState<JobPosting | null>(null)
  const [applications, setApplications] = useState<JobApplication[]>([])
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState<number | null>(null)
  const [expanded, setExpanded] = useState<number | null>(null)

  useEffect(() => {
    Promise.all([getJob(jobId), getApplicationsByJob(jobId)])
      .then(([j, apps]) => { setJob(j); setApplications(apps) })
      .catch(() => showToast('Failed to load data', 'error'))
      .finally(() => setLoading(false))
  }, [jobId])

  const handleStatusChange = async (appId: number, status: AppStatus) => {
    setUpdating(appId)
    try {
      await updateApplication(appId, { status })
      setApplications((prev) => prev.map((a) => a.id === appId ? { ...a, status } : a))
      showToast(`Status updated to ${status}`, 'success')
    } catch (err) {
      if (err instanceof ApiError) showToast(err.message, 'error')
      else showToast('Failed to update', 'error')
    } finally {
      setUpdating(null) }
  }

  if (loading) {
    return (
      <div className="space-y-4 animate-pulse max-w-4xl mx-auto">
        <div className="h-8 bg-gray-200 rounded w-1/2" />
        <div className="h-64 bg-gray-200 rounded" />
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link href="/admin/careers" className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
          <ArrowLeft size={18} className="text-gray-600" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-[#071A30]">Applications</h1>
          {job && (
            <p className="text-sm text-gray-500 mt-0.5 flex items-center gap-2">
              <Briefcase size={13} /> {job.title} · {job.department} · {job.location}
            </p>
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {STATUS_OPTIONS.map((s) => {
          const count = applications.filter((a) => a.status === s).length
          return (
            <div key={s} className={`p-3 rounded-xl border text-left ${STATUS_STYLES[s]}`}>
              <p className="text-xs opacity-70 capitalize">{s}</p>
              <p className="text-xl font-bold mt-0.5">{count}</p>
            </div>
          )
        })}
      </div>

      {/* Applications */}
      {applications.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
          <Users className="mx-auto text-gray-300 mb-3" size={48} />
          <p className="text-gray-500 font-medium">No applications yet</p>
          <p className="text-sm text-gray-400 mt-1">Share the job posting to get more applicants.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {applications.map((app) => (
            <div key={app.id} className="bg-white rounded-xl border border-gray-200 hover:border-gray-300 transition-all overflow-hidden">
              <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-4 flex-1 min-w-0">
                  <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#F4511E] to-[#BF360C] flex items-center justify-center text-white font-bold text-lg shrink-0">
                    {app.full_name.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-bold text-[#071A30]">{app.full_name}</h3>
                      <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full border ${STATUS_STYLES[app.status as AppStatus]}`}>
                        {app.status.charAt(0).toUpperCase() + app.status.slice(1)}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-3 mt-1 text-xs text-gray-400">
                      <span className="flex items-center gap-1"><Mail size={11} />{app.email}</span>
                      {app.phone && <span className="flex items-center gap-1"><Phone size={11} />{app.phone}</span>}
                      <span className="flex items-center gap-1">
                        <Calendar size={11} />
                        {new Date(app.applied_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <div className="relative">
                    <select value={app.status} disabled={updating === app.id}
                      onChange={(e) => handleStatusChange(app.id, e.target.value as AppStatus)}
                      className="pl-3 pr-7 py-2 border border-gray-200 rounded-lg text-xs font-medium bg-white focus:outline-none focus:border-[#E65100] appearance-none cursor-pointer disabled:opacity-50">
                      {STATUS_OPTIONS.map((s) => (
                        <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={12} />
                  </div>
                  <button onClick={() => setExpanded(expanded === app.id ? null : app.id)}
                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                    <Eye size={16} className="text-gray-500" />
                  </button>
                </div>
              </div>

              {expanded === app.id && (
                <div className="border-t border-gray-100 px-5 py-5 bg-gray-50 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                    {app.years_of_experience && (
                      <div className="flex items-center gap-2">
                        <Briefcase size={14} className="text-gray-400" />
                        <span className="text-gray-500">Experience:</span>
                        <span className="font-semibold text-[#071A30]">{app.years_of_experience} years</span>
                      </div>
                    )}
                    {app.current_location && (
                      <div className="flex items-center gap-2">
                        <Globe size={14} className="text-gray-400" />
                        <span className="text-gray-500">Location:</span>
                        <span className="font-semibold text-[#071A30]">{app.current_location}</span>
                      </div>
                    )}
                    {app.linkedin_url && (
                      <a href={app.linkedin_url} target="_blank" rel="noopener noreferrer"
                        className="flex items-center gap-2 text-blue-600 hover:underline">
                        <Linkedin size={14} /> LinkedIn <ExternalLink size={11} />
                      </a>
                    )}
                    {app.portfolio_url && (
                      <a href={app.portfolio_url} target="_blank" rel="noopener noreferrer"
                        className="flex items-center gap-2 text-[#E65100] hover:underline">
                        <Globe size={14} /> Portfolio <ExternalLink size={11} />
                      </a>
                    )}
                    {app.resume_url && (
                      <a href={app.resume_url} target="_blank" rel="noopener noreferrer"
                        className="flex items-center gap-2 text-green-600 hover:underline">
                        <ExternalLink size={14} /> Resume
                      </a>
                    )}
                  </div>
                  {app.cover_letter && (
                    <div>
                      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Cover Letter</p>
                      <div className="bg-white border border-gray-200 rounded-xl p-4">
                        <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">{app.cover_letter}</p>
                      </div>
                    </div>
                  )}
                  <div className="flex items-center gap-3 pt-2 border-t border-gray-200">
                    <a href={`mailto:${app.email}?subject=Re: Your application at LogicEMB`}
                      className="inline-flex items-center gap-2 px-4 py-2 bg-[#071A30] text-white text-sm font-semibold rounded-xl hover:bg-[#0d2a4a] transition-colors">
                      <Mail size={14} /> Reply via Email
                    </a>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
