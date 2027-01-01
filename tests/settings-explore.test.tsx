import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react'

const { apiRequestMock, mockUser } = vi.hoisted(() => ({
  apiRequestMock: vi.fn(),
  mockUser: {
    id: 1,
    full_name: 'Dinesh Sharma',
    email: 'dpsh2022@gmail.com',
    role: 'super_admin',
    avatar_url: null as string | null,
  },
}))

vi.mock('@/lib/api-client', () => ({
  BASE_URL: 'https://api.test/api/v1',
  apiRequest: apiRequestMock,
  absoluteUploadUrl: (url: string) => url,
  uploadImage: vi.fn(),
  ApiError: class ApiError extends Error {},
}))

vi.mock('@/lib/contexts/auth-context', () => ({
  useAuth: () => ({ user: mockUser, token: 'tok', isLoading: false, signIn: vi.fn(), signOut: vi.fn() }),
}))

vi.mock('next/link', () => ({
  __esModule: true,
  default: ({ href, children, ...rest }: any) => (
    <a href={typeof href === 'string' ? href : '#'} {...rest}>{children}</a>
  ),
}))

vi.mock('next/image', () => ({
  __esModule: true,
  default: ({ src, alt }: any) => <img src={src} alt={alt} />,
}))

import SettingsPage from '@/app/admin/settings/page'
import { ToastProvider } from '@/components/admin/Toast'

async function renderPage() {
  render(
    <ToastProvider>
      <SettingsPage />
    </ToastProvider>
  )
  await act(async () => {})
}

describe('Admin settings — explore links + real profile', () => {
  beforeEach(() => {
    apiRequestMock.mockReset()
    apiRequestMock.mockImplementation((url: string) => {
      if (url === '/explore') {
        return Promise.resolve({ items: [{ label: 'STM32 tutorials', href: '/tutorials?q=STM32' }] })
      }
      return Promise.resolve({})
    })
    localStorage.clear()
  })

  it('renders each explore link as a friendly name + destination row', async () => {
    await renderPage()
    expect(await screen.findByDisplayValue('STM32 tutorials')).toBeInTheDocument()
    expect(screen.getByDisplayValue('/tutorials?q=STM32')).toBeInTheDocument()
  })

  it('lets a non-technical admin add another link row', async () => {
    await renderPage()
    await screen.findByDisplayValue('STM32 tutorials')

    fireEvent.click(screen.getByRole('button', { name: /add another link/i }))

    expect(screen.getAllByPlaceholderText('e.g. STM32 tutorials')).toHaveLength(2)
  })

  it('shows the real signed-in admin instead of the placeholder account', async () => {
    await renderPage()
    expect(await screen.findByText('Dinesh Sharma')).toBeInTheDocument()
    expect(screen.getByText('dpsh2022@gmail.com')).toBeInTheDocument()
    expect(screen.getByText('Super Admin')).toBeInTheDocument()
    expect(screen.queryByText('Admin User')).toBeNull()
    expect(screen.queryByText('admin@logicemb.com')).toBeNull()
  })

  it('shows a saving state on the Save Settings button', async () => {
    await renderPage()
    await screen.findByDisplayValue('STM32 tutorials')

    fireEvent.click(screen.getByRole('button', { name: /save settings/i }))
    expect(await screen.findByText('Saving…')).toBeInTheDocument()

    await waitFor(() => expect(screen.getByRole('button', { name: /save settings/i })).toBeInTheDocument())
  })
})
