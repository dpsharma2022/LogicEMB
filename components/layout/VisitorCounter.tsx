'use client'

import { useEffect, useState } from 'react'
import { Eye, Radio } from 'lucide-react'
import { apiRequest } from '@/lib/api-client'

const VISITOR_ID_KEY = 'logicemb_visitor_id'
const REFRESH_INTERVAL_MS = 30_000

export default function VisitorCounter() {
  const [count, setCount] = useState<number | null>(null)

  useEffect(() => {
    let active = true

    const updateCount = async (register: boolean) => {
      try {
        let visitorId = localStorage.getItem(VISITOR_ID_KEY)
        if (!visitorId) {
          visitorId = crypto.randomUUID()
          localStorage.setItem(VISITOR_ID_KEY, visitorId)
        }

        const result = register
          ? await apiRequest<{ count: number }>('/visitors/count', {
              method: 'POST',
              body: JSON.stringify({ visitor_id: visitorId }),
            })
          : await apiRequest<{ count: number }>('/visitors/count', { cache: 'no-store' })
        if (active && Number.isFinite(result.count)) setCount(result.count)
      } catch {
        // Keep the footer usable when analytics is temporarily unavailable.
      }
    }

    void updateCount(true)
    const interval = window.setInterval(() => void updateCount(false), REFRESH_INTERVAL_MS)
    return () => {
      active = false
      window.clearInterval(interval)
    }
  }, [])

  return (
    <div className="inline-flex items-center gap-3 rounded-2xl border border-white/10 bg-gradient-to-r from-[#24324d] to-[#1d2941] px-4 py-3 shadow-lg shadow-black/10">
      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E65100]/15 text-[#ff9b62]">
        <Eye size={20} strokeWidth={2.2} />
      </span>
      <span className="min-w-0">
        <span className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-gray-400">
          Unique visitors <Radio size={11} className="text-emerald-400" />
        </span>
        <span aria-live="polite" className="block text-lg font-bold tabular-nums text-white">
          {count === null ? '—' : count.toLocaleString('en-IN')}
        </span>
      </span>
      <span className="ml-1 flex items-center gap-1.5 rounded-full bg-emerald-400/10 px-2 py-1 text-[10px] font-medium text-emerald-300">
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" /> LIVE
      </span>
    </div>
  )
}
