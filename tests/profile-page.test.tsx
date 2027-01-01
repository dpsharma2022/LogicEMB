import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'

const { mockUser } = vi.hoisted(() => ({
  mockUser: {
    id: 3,
    full_name: 'dinesh sharma',
    email: 'dpsh2022@gmail.com',
    role: 'super_admin',
    avatar_url: null as string | null,
  },
}))

vi.mock('next/navigation', () => ({ useRouter: () => ({ replace: vi.fn(), push: vi.fn() }) }))
vi.mock('@/lib/contexts/auth-context', () => ({
  useAuth: () => ({ user: mockUser, token: 'tok', isLoading: false, signIn: vi.fn(), signOut: vi.fn() }),
}))
vi.mock('@/lib/hooks/useRequireAuth', () => ({
  useRequireAuth: () => ({ user: mockUser, token: 'tok', isLoading: false, isAuthenticated: true }),
}))
vi.mock('next/link', () => ({
  __esModule: true,
  default: ({ href, children, ...rest }: any) => (
    <a href={typeof href === 'string' ? href : '#'} {...rest}>{children}</a>
  ),
}))

import ProfilePage from '@/app/profile/page'

describe('My profile page', () => {
  it('renders the real account details', () => {
    render(<ProfilePage />)
    // Name shows in both the hero heading and the "Full name" tile.
    expect(screen.getAllByText('dinesh sharma').length).toBeGreaterThan(0)
    // Email shows in both the hero identity row and the "Email address" tile.
    expect(screen.getAllByText('dpsh2022@gmail.com').length).toBeGreaterThan(0)
  })

  it('shows a friendly role label instead of the raw role value', () => {
    render(<ProfilePage />)
    // Role shows in both the hero badge and the "Account type" tile.
    expect(screen.getAllByText('Super Admin').length).toBeGreaterThan(0)
    expect(screen.queryByText('super_admin')).toBeNull()
  })

  it('offers admin dashboard access and a sign out action for admins', () => {
    render(<ProfilePage />)
    expect(screen.getByText('Admin dashboard')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /sign out/i })).toBeInTheDocument()
  })
})
