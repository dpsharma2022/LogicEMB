import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Users } from 'lucide-react'
import { StatsCard } from '@/components/admin/StatsCard'

describe('StatsCard redesign', () => {
  it('renders the title and value', () => {
    render(<StatsCard title="Total Users" value={42} icon={Users} color="bg-blue-500" />)
    expect(screen.getByText('Total Users')).toBeInTheDocument()
    expect(screen.getByText('42')).toBeInTheDocument()
  })

  it('maps the legacy color prop to a gradient tile theme', () => {
    const { container } = render(<StatsCard title="Total Users" value={42} icon={Users} color="bg-blue-500" />)
    expect(container.querySelector('.from-blue-500')).not.toBeNull()
    expect(container.querySelector('.to-indigo-600')).not.toBeNull()
  })

  it('falls back to a neutral theme for an unknown color', () => {
    const { container } = render(<StatsCard title="Mystery" value={7} icon={Users} color="bg-pink-500" />)
    expect(container.querySelector('.from-slate-600')).not.toBeNull()
  })

  it('shows the change badge with an upward trend', () => {
    render(<StatsCard title="Enrollments" value={12} change="+5%" icon={Users} color="bg-green-500" trend="up" />)
    expect(screen.getByText('+5%')).toBeInTheDocument()
  })
})
