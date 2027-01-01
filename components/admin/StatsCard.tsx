'use client'

import { LucideIcon, TrendingUp, TrendingDown } from 'lucide-react'

interface StatsCardProps {
  title: string
  value: string | number
  change?: string
  icon: LucideIcon
  color: string
  trend?: 'up' | 'down'
}

// Maps the legacy `color` prop (e.g. "bg-blue-500") to a richer visual theme.
const themes: Record<string, { tile: string; glow: string; ring: string }> = {
  'bg-blue-500': { tile: 'from-blue-500 to-indigo-600', glow: 'bg-blue-400', ring: 'ring-blue-200/60' },
  'bg-green-500': { tile: 'from-emerald-500 to-green-600', glow: 'bg-emerald-400', ring: 'ring-emerald-200/60' },
  'bg-purple-500': { tile: 'from-violet-500 to-purple-600', glow: 'bg-violet-400', ring: 'ring-violet-200/60' },
  'bg-orange-500': { tile: 'from-orange-500 to-[#BF360C]', glow: 'bg-orange-400', ring: 'ring-orange-200/60' },
}

const fallbackTheme = { tile: 'from-slate-600 to-slate-800', glow: 'bg-slate-400', ring: 'ring-slate-200/60' }

export function StatsCard({ title, value, change, icon: Icon, color, trend = 'up' }: StatsCardProps) {
  const theme = themes[color] ?? fallbackTheme

  return (
    <div className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 transition-all duration-300 hover:-translate-y-1 hover:border-transparent hover:shadow-[0_22px_45px_-22px_rgba(7,26,48,0.45)]">
      {/* soft accent glow that intensifies on hover */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -right-10 -top-12 h-32 w-32 rounded-full ${theme.glow} opacity-25 blur-3xl transition-opacity duration-300 group-hover:opacity-50`}
      />
      <div className="relative flex items-start justify-between">
        <div className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${theme.tile} shadow-lg ring-4 ${theme.ring} transition-transform duration-300 group-hover:scale-105`}>
          <Icon className="text-white" size={22} strokeWidth={2.2} />
        </div>
        {change && (
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium ${
              trend === 'up' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-600'
            }`}
          >
            {trend === 'up' ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
            {change}
          </span>
        )}
      </div>
      <p className="relative mt-5 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">{title}</p>
      <p className="relative mt-1 text-[2rem] font-bold leading-none tracking-tight text-[#0B2239] tabular-nums">{value}</p>
    </div>
  )
}
