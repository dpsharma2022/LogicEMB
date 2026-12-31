'use client'

import { useEffect, useState } from 'react'
import { Eye, Radio } from 'lucide-react'
import { apiRequest } from '@/lib/api-client'

const REFRESH_INTERVAL_MS = 30_000

export default function VisitorCounter() {
  const [count, setCount] = useState<number | null>(null)
  const [unavailable, setUnavailable] = useState(false)

  useEffect(() => {
    let active = true

    const updateCount = async () => {
      try {
        const result = await apiRequest<{ count: number }>('/visitors/count', { cache: 'no-store' })
        if (active && Number.isFinite(result.count)) {
          setCount(result.count)
          setUnavailable(false)
        }
      } catch {
        if (active) setUnavailable(true)
      }
    }

    void updateCount()
    const interval = window.setInterval(() => void updateCount(), REFRESH_INTERVAL_MS)
    return () => {
      active = false
      window.clearInterval(interval)
    }
  }, [])

  return (
    <div className="inline-flex items-center gap-2.5 text-sm text-gray-400">
      <Eye size={16} className="shrink-0 text-[#FF9418]" strokeWidth={1.8} />
      <span>Visitors</span>
      <span aria-live="polite" className="font-normal tabular-nums text-gray-200">
        {count === null ? (unavailable ? 'Unavailable' : 'Loading…') : count.toLocaleString('en-IN')}
      </span>
      {count !== null && <Radio size={12} aria-label="Visitor count is live" className="text-emerald-400" />}
    </div>
  )
}
