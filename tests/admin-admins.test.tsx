import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react'

const { apiRequestMock } = vi.hoisted(() => ({ apiRequestMock: vi.fn() }))

vi.mock('@/lib/api-client', () => ({
  apiRequest: apiRequestMock,
  ApiError: class ApiError extends Error {
    status: number
    constructor(status: number, message: string) {
      super(message)
      this.status = status
      this.name = 'ApiError'
    }
  },
}))

import AdminAccountsPage from '@/app/admin/admins/page'
import { ToastProvider } from '@/components/admin/Toast'
import { ADMIN_FEATURES } from '@/lib/admin/permissions'

const admin = {
  id: 1,
  full_name: 'Jane Admin',
  email: 'jane@logicemb.com',
  role: 'admin',
  created_at: '2024-01-01T00:00:00Z',
  permissions: null,
}

async function renderPage() {
  render(
    <ToastProvider>
      <AdminAccountsPage />
    </ToastProvider>
  )
  await act(async () => {})
}

describe('AdminAccountsPage permissions UI', () => {
  beforeEach(() => {
    apiRequestMock.mockReset()
    apiRequestMock.mockResolvedValue({ data: [admin] })
  })

  it('opens the edit modal with a toggle row for every feature label', async () => {
    await renderPage()

    fireEvent.click(screen.getByRole('button', { name: /edit jane@logicemb.com/i }))

    for (const feature of ADMIN_FEATURES) {
      expect(screen.getByText(feature.label)).toBeInTheDocument()
    }
    expect(screen.getAllByLabelText(/read$/i)).toHaveLength(ADMIN_FEATURES.length)
    expect(screen.getAllByLabelText(/delete$/i)).toHaveLength(ADMIN_FEATURES.length)
  })

  it('sends default all-on permissions when creating an admin', async () => {
    await renderPage()

    fireEvent.click(screen.getByRole('button', { name: /^create admin$/i }))
    fireEvent.change(screen.getByPlaceholderText('Jane Admin'), { target: { value: 'New Admin' } })
    fireEvent.change(screen.getByPlaceholderText('jane@logicemb.com'), { target: { value: 'new@logicemb.com' } })
    fireEvent.change(screen.getByPlaceholderText('Min. 8 characters'), { target: { value: 'Password123' } })
    fireEvent.click(screen.getByRole('button', { name: /create admin account/i }))

    await waitFor(() => expect(apiRequestMock.mock.calls.some((call) => call[1]?.method === 'POST')).toBe(true))

    const postCall = apiRequestMock.mock.calls.find((call) => call[1]?.method === 'POST')
    const body = JSON.parse(postCall![1].body)
    for (const feature of ADMIN_FEATURES) {
      expect(body.permissions[feature.key]).toEqual({ read: true, edit: true, delete: true })
    }
  })
})
