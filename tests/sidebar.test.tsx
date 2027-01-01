import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import type { AdminPermissions } from '@/lib/admin/permissions'

vi.mock('next/navigation', () => ({
  usePathname: () => '/admin',
  useRouter: () => ({ push: vi.fn() }),
}))
vi.mock('next/link', () => ({
  __esModule: true,
  default: ({ href, children, ...rest }: any) => (
    <a href={typeof href === 'string' ? href : '#'} {...rest}>
      {children}
    </a>
  ),
}))

import { Sidebar } from '@/components/admin/Sidebar'

describe('Sidebar permission filtering', () => {
  it('hides a section whose feature has all three actions disabled', () => {
    const permissions: AdminPermissions = { tutorials: { read: false, edit: false, delete: false } }

    render(<Sidebar isOpen onClose={vi.fn()} role="admin" permissions={permissions} />)

    expect(screen.queryByText('Tutorials')).not.toBeInTheDocument()
    expect(screen.getByText('Courses')).toBeInTheDocument()
  })

  it('shows every section when permissions is null', () => {
    render(<Sidebar isOpen onClose={vi.fn()} role="admin" permissions={null} />)

    expect(screen.getByText('Tutorials')).toBeInTheDocument()
    expect(screen.getByText('Settings')).toBeInTheDocument()
  })

  it('hides the Admins item for a plain admin and shows it for a super admin', () => {
    const { unmount } = render(<Sidebar isOpen onClose={vi.fn()} role="admin" permissions={null} />)
    expect(screen.queryByText('Admins')).not.toBeInTheDocument()
    unmount()

    render(<Sidebar isOpen onClose={vi.fn()} role="super_admin" permissions={null} />)
    expect(screen.getByText('Admins')).toBeInTheDocument()
  })
})
