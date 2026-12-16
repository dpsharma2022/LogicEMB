import { apiRequest } from '@/lib/api-client'

export interface JobPosting {
  id: number
  title: string
  department: string
  location: string
  type: string
  experience: string
  description: string
  requirements?: string
  responsibilities?: string
  salary_range?: string
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface JobApplication {
  id: number
  job_posting_id: number
  full_name: string
  email: string
  phone?: string
  resume_url?: string
  cover_letter?: string
  linkedin_url?: string
  portfolio_url?: string
  years_of_experience?: number
  current_location?: string
  status: 'pending' | 'reviewing' | 'interview' | 'rejected' | 'accepted'
  notes?: string
  applied_at: string
  updated_at: string
}

export interface JobPostingCreate {
  title: string
  department: string
  location: string
  type: string
  experience: string
  description: string
  requirements?: string
  responsibilities?: string
  salary_range?: string
  is_active?: boolean
}

export interface JobPostingUpdate {
  title?: string
  department?: string
  location?: string
  type?: string
  experience?: string
  description?: string
  requirements?: string
  responsibilities?: string
  salary_range?: string
  is_active?: boolean
}

export interface JobApplicationCreate {
  job_posting_id: number
  full_name: string
  email: string
  phone?: string
  resume_url?: string
  cover_letter?: string
  linkedin_url?: string
  portfolio_url?: string
  years_of_experience?: number
  current_location?: string
}

export interface JobApplicationUpdate {
  status?: 'pending' | 'reviewing' | 'interview' | 'rejected' | 'accepted'
  notes?: string
}

// Helper to get token from localStorage
const getToken = () => {
  if (typeof window !== 'undefined') {
    return localStorage.getItem('logicemb_token') || undefined
  }
  return undefined
}

// Public APIs
export const getJobs = async (department?: string) => {
  const params = department ? `?department=${encodeURIComponent(department)}` : ''
  return apiRequest<JobPosting[]>(`/careers/jobs${params}`)
}

export const getJob = async (jobId: number) => {
  return apiRequest<JobPosting>(`/careers/jobs/${jobId}`)
}

export const applyForJob = async (jobId: number, application: JobApplicationCreate) => {
  return apiRequest<JobApplication>(`/careers/jobs/${jobId}/apply`, {
    method: 'POST',
    body: JSON.stringify(application),
  })
}

// Admin APIs - Job Postings
export const createJobPosting = async (jobData: JobPostingCreate) => {
  return apiRequest<JobPosting>('/careers/admin/jobs', {
    method: 'POST',
    body: JSON.stringify(jobData),
    token: getToken(),
  })
}

export const getJobsAdmin = async (activeOnly: boolean = false) => {
  return apiRequest<JobPosting[]>(`/careers/admin/jobs?active_only=${activeOnly}`, {
    token: getToken(),
  })
}

export const updateJobPosting = async (jobId: number, jobData: JobPostingUpdate) => {
  return apiRequest<JobPosting>(`/careers/admin/jobs/${jobId}`, {
    method: 'PUT',
    body: JSON.stringify(jobData),
    token: getToken(),
  })
}

export const deleteJobPosting = async (jobId: number) => {
  return apiRequest<void>(`/careers/admin/jobs/${jobId}`, {
    method: 'DELETE',
    token: getToken(),
  })
}

// Admin APIs - Applications
export const getApplications = async (status?: string) => {
  const params = status ? `?status=${encodeURIComponent(status)}` : ''
  return apiRequest<JobApplication[]>(`/careers/admin/applications${params}`, {
    token: getToken(),
  })
}

export const getApplicationsByJob = async (jobId: number) => {
  return apiRequest<JobApplication[]>(`/careers/admin/jobs/${jobId}/applications`, {
    token: getToken(),
  })
}

export const getApplication = async (applicationId: number) => {
  return apiRequest<JobApplication>(`/careers/admin/applications/${applicationId}`, {
    token: getToken(),
  })
}

export const updateApplication = async (applicationId: number, data: JobApplicationUpdate) => {
  return apiRequest<JobApplication>(`/careers/admin/applications/${applicationId}`, {
    method: 'PUT',
    body: JSON.stringify(data),
    token: getToken(),
  })
}

export const deleteApplication = async (applicationId: number) => {
  return apiRequest<void>(`/careers/admin/applications/${applicationId}`, {
    method: 'DELETE',
    token: getToken(),
  })
}

// Admin APIs - Statistics
export const getJobStats = async () => {
  return apiRequest<{ active_jobs: number }>('/careers/admin/stats/jobs', {
    token: getToken(),
  })
}

export const getApplicationStats = async () => {
  return apiRequest<{
    pending: number
    reviewing: number
    interview: number
    rejected: number
    accepted: number
  }>('/careers/admin/stats/applications', {
    token: getToken(),
  })
}
