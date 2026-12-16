'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import {
  Users, ArrowLeft, Search, Filter, Mail, Phone,
  Linkedin, Globe, Calendar, Briefcase, ChevronDown,
  CheckCircle, XCircle, Clock, Eye, ExternalLink
} from 'lucide-react'
import {
  getApplications, getJobsAdmin, updateApplication,
  type JobApplication, type JobPosting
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

const STATUS_ICONS: Record<AppStatus, React.ReactNode> = {
  pending:   <Clock size={13} />,
  reviewing: <Eye size={13} />,
  interview: <Users size={13} />,
  rejected:  <XCircle size={13} />,
  accepted:  <CheckCircle size={13} />,
}

export default function AdminApplicationsPage() {
  const { showToast } = useToast()
  const [applications, setApplications] = useState<JobApplication[]>([])
  const [jobs, setJobs] = useState<JobPosting[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState<string>('all')
  const [filterJob, setFilterJob] = useState<string>('all')
  const [updating, setUpdating] = useState<number | null>(null)
  const [expanded, setExpanded] = useState<number | null>(null)

  useEffect(() => {
    Promise.all([getApplications(), getJobsAdmin()])
      .then(([apps, j]) => {
        setApplications(apps)
        setJobs(j)
      })
      .catch(() => showToast('Failed to load applications', 'error'))
      .finally(() => setLoading(false))
  }, [])

  const handleStatusChange = async (appId: number, status: AppStatus) => {
    setUpdating(appId)
    try {
      await updateApplication(appId, { status })
      setApplications((prev) =>
        prev.map((a) => (a.id === appId ? { ...a, status } : a))
      )
      showToast(`Status updated to ${status}`, 'success')
    } catch (err) {
      if (err instanceof ApiError) showToast(err.message, 'error')
      else showToast('Failed to update status', 'error')
    } finally {
      setUpdating(null)
    }
  }

  const getJobTitle = (jobId: number) =>
    jobs.find((j) => j.id === jobId)?.title ?? `Job #${jobId}`

  const filtered = applications.filter((app) => {
    const matchSearch = !search ||
      app.full_name.toLowerCase().includes(search.toLowerCase()) ||
      app.email.toLowerCase().includes(search.toLowerCase())
    const matchStatus = filterStatus === 'all' || app.status === filterStatus
    const matchJob = filterJob === 'all' || app.job_posting_id === Number(filterJob)
    return matchSearch && matchStatus && matchJob
  })

  const counts = STATUS_OPTIONS.reduce((acc, s) => {
    acc[s] = applications.filter((a) => a.status === s).length
    return acc
  }, {} as Record<AppStatus, number>)

  if (loading) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-10 bg-gray-200 rounded w-1/3" />
        <div className="h-64 bg-gray-200 rounded" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link href="/admin/careers"
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <ArrowLeft size={18} className="text-gray-600" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-[#071A30] flex items-center gap-2">
              <Users size={24} /> All Applications
            </h1>
            <p className="text-sm text-gray-500 mt-0.5">
              {applications.length} total · {counts.pending} pending review
            </p>
          </div>
        </div>
      </div>

      {/* Status summary */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {STATUS_OPTIONS.map((s) => (
          <button key={s} onClick={() => setFilterStatus(filterStatus === s ? 'all' : s)}
            className={`p-3 rounded-xl border text-left transition-all ${
              filterStatus === s ? STATUS_STYLES[s] + ' ring-2 ring-offset-1 ring-current' : 'bg-white border-gray-200 hover:border-gray-300'
            }`}>
            <p className="text-xs text-gray-500 capitalize">{s}</p>
            <p className="text-xl font-bold text-[#071A30] mt-0.5">{counts[s]}</p>
          </button>
        ))}
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
          <input type="text" placeholder="Search by name or email..." value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-[#E65100]" />
        </div>
        <select value={filterJob} onChange={(e) => setFilterJob(e.target.value)}
          className="px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:border-[#E65100] min-w-[200px]">
          <option value="all">All Positions</option>
          {jobs.map((j) => (
            <option key={j.id} value={j.id}>{j.title}</option>
          ))}
        </select>
        <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}
          className="px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:border-[#E65100]">
          <option value="all">All Statuses</option>
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s} className="capitalize">{s.charAt(0).toUpperCase() + s.slice(1)}</option>
          ))}
        </select>
      </div>

      {/* Applications list */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
          <Users className="mx-auto text-gray-300 mb-3" size={48} />
          <p className="text-gray-500 font-medium">No applications found</p>
          <p className="text-sm text-gray-400 mt-1">
            {applications.length === 0 ? 'No one has applied yet.' : 'Try adjusting your filters.'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((app) => (
            <div key={app.id}
              className="bg-white rounded-xl border border-gray-200 hover:border-gray-300 transition-all overflow-hidden">

              {/* Main row */}
              <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-4 flex-1 min-w-0">
                  {/* Avatar */}
                  <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#F4511E] to-[#BF360C] flex items-center justify-center text-white font-bold text-lg shrink-0">
                    {app.full_name.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-bold text-[#071A30]">{app.full_name}</h3>
                      <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full border ${STATUS_STYLES[app.status as AppStatus]}`}>
                        {STATUS_ICONS[app.status as AppStatus]}
                        {app.status.charAt(0).toUpperCase() + app.status.slice(1)}
                      </span>
                    </div>
                    <p className="text-sm text-gray-500 mt-0.5">{getJobTitle(app.job_posting_id)}</p>
                    <div className="flex flex-wrap gap-3 mt-2 text-xs text-gray-400">
                      <span className="flex items-center gap-1"><Mail size={12} />{app.email}</span>
                      {app.phone && <span className="flex items-center gap-1"><Phone size={12} />{app.phone}</span>}
                      <span className="flex items-center gap-1">
                        <Calendar size={12} />
                        {new Date(app.applied_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {/* Status changer */}
                  <div className="relative">
                    <select
                      value={app.status}
                      disabled={updating === app.id}
                      onChange={(e) => handleStatusChange(app.id, e.target.value as AppStatus)}
                      className="pl-3 pr-7 py-2 border border-gray-200 rounded-lg text-xs font-medium bg-white focus:outline-none focus:border-[#E65100] appearance-none cursor-pointer disabled:opacity-50"
                    >
                      {STATUS_OPTIONS.map((s) => (
                        <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={12} />
                  </div>

                  {/* Expand button */}
                  <button
                    onClick={() => setExpanded(expanded === app.id ? null : app.id)}
                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                    title="View details"
                  >
                    <Eye size={16} className="text-gray-500" />
                  </button>
                </div>
              </div>

              {/* Expanded details */}
              {expanded === app.id && (
                <div className="border-t border-gray-100 px-5 py-5 bg-gray-50 space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {app.years_of_experience && (
                      <div className="flex items-center gap-2 text-sm">
                        <Briefcase size={15} className="text-gray-400" />
                        <span className="text-gray-500">Experience:</span>
                        <span className="font-semibold text-[#071A30]">{app.years_of_experience} years</span>
                      </div>
                    )}
                    {app.current_location && (
                      <div className="flex items-center gap-2 text-sm">
                        <Globe size={15} className="text-gray-400" />
                        <span className="text-gray-500">Location:</span>
                        <span className="font-semibold text-[#071A30]">{app.current_location}</span>
                      </div>
                    )}
                    {app.linkedin_url && (
                      <a href={app.linkedin_url} target="_blank" rel="noopener noreferrer"
                        className="flex items-center gap-2 text-sm text-blue-600 hover:underline">
                        <Linkedin size={15} /> View LinkedIn
                        <ExternalLink size={12} />
                      </a>
                    )}
                    {app.portfolio_url && (
                      <a href={app.portfolio_url} target="_blank" rel="noopener noreferrer"
                        className="flex items-center gap-2 text-sm text-[#E65100] hover:underline">
                        <Globe size={15} /> View Portfolio
                        <ExternalLink size={12} />
                      </a>
                    )}
                    {app.resume_url && (
                      <a href={app.resume_url} target="_blank" rel="noopener noreferrer"
                        className="flex items-center gap-2 text-sm text-green-600 hover:underline">
                        <ExternalLink size={15} /> View Resume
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

                  {/* Quick email action */}
                  <div className="flex items-center gap-3 pt-2 border-t border-gray-200">
                    <a href={`mailto:${app.email}?subject=Re: Your application for ${getJobTitle(app.job_posting_id)} at LogicEMB`}
                      className="inline-flex items-center gap-2 px-4 py-2 bg-[#071A30] text-white text-sm font-semibold rounded-xl hover:bg-[#0d2a4a] transition-colors">
                      <Mail size={14} /> Reply via Email
                    </a>
                    <span className="text-xs text-gray-400">Sends to {app.email}</span>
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
