'use client'

import { useEffect, useState } from 'react'
import { Eye, Radio } from 'lucide-react'
import { apiRequest } from '@/lib/api-client'

const VISITOR_ID_KEY = 'logicemb_visitor_id'
const REFRESH_INTERVAL_MS = 30_000

function createVisitorId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') return crypto.randomUUID()
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (char) => {
    const random = Math.floor(Math.random() * 16)
    return (char === 'x' ? random : (random & 0x3) | 0x8).toString(16)
  })
}

export default function VisitorCounter() {
  const [count, setCount] = useState<number | null>(null)
  const [unavailable, setUnavailable] = useState(false)

  useEffect(() => {
    let active = true

    const updateCount = async (register: boolean) => {
      try {
        let visitorId = localStorage.getItem(VISITOR_ID_KEY)
        if (!visitorId) {
          visitorId = createVisitorId()
          localStorage.setItem(VISITOR_ID_KEY, visitorId)
        }

        const result = register
          ? await apiRequest<{ count: number }>('/visitors/count', {
              method: 'POST',
              body: JSON.stringify({ visitor_id: visitorId }),
            })
          : await apiRequest<{ count: number }>('/visitors/count', { cache: 'no-store' })
        if (active && Number.isFinite(result.count)) {
          setCount(result.count)
          setUnavailable(false)
        }
      } catch {
        if (active) setUnavailable(true)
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
    <div className="inline-flex items-center gap-2.5 text-sm text-gray-400">
      <Eye size={16} className="shrink-0 text-[#FF9418]" strokeWidth={1.8} />
      <span>Visitors</span>
      <span aria-live="polite" className="font-semibold tabular-nums text-gray-200">
        {count === null ? (unavailable ? 'Unavailable' : 'Loading…') : count.toLocaleString('en-IN')}
      </span>
      {count !== null && <Radio size={12} aria-label="Visitor count is live" className="text-emerald-400" />}
    </div>
  )
}
