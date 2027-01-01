import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { TopBar } from '@/components/admin/TopBar'

describe('Admin TopBar welcome label', () => {
  const baseProps = { title: 'Dashboard', onMenuClick: vi.fn() }

  it('greets a super admin as "Super Admin"', () => {
    render(<TopBar {...baseProps} role="super_admin" userName="Dinesh Sharma" />)
    expect(screen.getByText('Welcome back, Super Admin')).toBeInTheDocument()
  })

  it('greets a regular admin as "Admin"', () => {
    render(<TopBar {...baseProps} role="admin" userName="Jane Admin" />)
    expect(screen.getByText('Welcome back, Admin')).toBeInTheDocument()
  })

  it('falls back to the user name when the role is unknown', () => {
    render(<TopBar {...baseProps} role="editor" userName="Ravi Kumar" />)
    expect(screen.getByText('Welcome back, Ravi Kumar')).toBeInTheDocument()
  })

  it('uses the user name initial for the avatar and renders the title', () => {
    render(<TopBar {...baseProps} role="super_admin" userName="Dinesh Sharma" />)
    expect(screen.getByText('Dashboard')).toBeInTheDocument()
    expect(screen.getByText('D')).toBeInTheDocument()
  })
})
