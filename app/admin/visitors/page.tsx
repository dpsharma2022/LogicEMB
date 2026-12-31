'use client'

import { useEffect, useState } from 'react'
import { apiRequest } from '@/lib/api-client'

interface Visitor {
  id: number
  first_seen_at: string
  landing_page: string | null
  referrer: string | null
  browser: string | null
  language: string | null
  timezone: string | null
  screen_size: string | null
}

export default function VisitorsPage() {
  const [visitors, setVisitors] = useState<Visitor[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const token = localStorage.getItem('logicemb_token') ?? ''
    apiRequest<Visitor[]>('/visitors/admin', { token })
      .then(setVisitors)
      .catch((cause) => setError(cause instanceof Error ? cause.message : 'Could not load visitors'))
      .finally(() => setLoading(false))
  }, [])

  return <section className="space-y-5">
    <div><h1 className="text-2xl font-bold text-[#071A30]">Visitors</h1><p className="mt-1 text-sm text-gray-500">Anonymous analytics from visitors who accepted analytics cookies. Names and contact details are not collected from anonymous visits.</p></div>
    {error && <p role="alert" className="rounded-lg bg-red-50 p-4 text-sm text-red-700">{error}</p>}
    <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
      <table className="w-full min-w-[760px] text-left text-sm">
        <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500"><tr><th className="px-4 py-3">First seen</th><th className="px-4 py-3">Landing page</th><th className="px-4 py-3">Browser</th><th className="px-4 py-3">Language / timezone</th><th className="px-4 py-3">Screen</th><th className="px-4 py-3">Referrer</th></tr></thead>
        <tbody className="divide-y divide-gray-100">{loading ? <tr><td colSpan={6} className="px-4 py-10 text-center text-gray-500">Loading visitors…</td></tr> : visitors.length === 0 ? <tr><td colSpan={6} className="px-4 py-10 text-center text-gray-500">No consented visits recorded yet.</td></tr> : visitors.map((visitor) => <tr key={visitor.id}><td className="whitespace-nowrap px-4 py-3">{new Date(visitor.first_seen_at).toLocaleString()}</td><td className="max-w-52 truncate px-4 py-3">{visitor.landing_page || '—'}</td><td className="px-4 py-3">{visitor.browser || '—'}</td><td className="px-4 py-3">{[visitor.language, visitor.timezone].filter(Boolean).join(' · ') || '—'}</td><td className="px-4 py-3">{visitor.screen_size || '—'}</td><td className="max-w-52 truncate px-4 py-3">{visitor.referrer || 'Direct'}</td></tr>)}</tbody>
      </table>
    </div>
  </section>
}
