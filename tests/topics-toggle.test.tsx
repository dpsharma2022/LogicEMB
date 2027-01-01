import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react'

const { getAdminCategoriesMock, updateCategoryMock } = vi.hoisted(() => ({
  getAdminCategoriesMock: vi.fn(),
  updateCategoryMock: vi.fn(),
}))

vi.mock('@/lib/api/categories', () => ({
  getAdminCategories: getAdminCategoriesMock,
  updateCategory: updateCategoryMock,
  createCategory: vi.fn(),
}))

vi.mock('@/lib/api-client', () => ({
  BASE_URL: 'https://api.test/api/v1',
  apiRequest: vi.fn(),
  absoluteUploadUrl: (url: string) => url,
  uploadImage: vi.fn(),
  ApiError: class ApiError extends Error {},
}))

import AdminTopicsPage from '@/app/admin/topics/page'
import { ToastProvider } from '@/components/admin/Toast'

const topics = [
  { id: 1, name: 'Python', slug: 'python', description: 'Python topic', parent_id: null, is_active: true },
  { id: 2, name: 'Testing', slug: 'testing', description: 'Testing topic', parent_id: null, is_active: false },
]

async function renderPage() {
  render(
    <ToastProvider>
      <AdminTopicsPage />
    </ToastProvider>
  )
  await act(async () => {})
}

describe('Admin topics hide/show toggle', () => {
  beforeEach(() => {
    getAdminCategoriesMock.mockReset()
    updateCategoryMock.mockReset()
    getAdminCategoriesMock.mockResolvedValue(topics)
    updateCategoryMock.mockResolvedValue(topics[0])
    localStorage.setItem('logicemb_token', 'tok')
  })

  it('shows a distinct status pill for visible and hidden topics', async () => {
    await renderPage()
    expect(screen.getByText('Visible')).toBeInTheDocument()
    expect(screen.getByText('Hidden')).toBeInTheDocument()
  })

  it('labels the toggle with the action and exposes aria-pressed state', async () => {
    await renderPage()

    const activeToggle = screen.getByRole('button', { name: 'Hide Python' })
    const hiddenToggle = screen.getByRole('button', { name: 'Show Testing' })

    expect(activeToggle).toHaveAttribute('aria-pressed', 'true')
    expect(hiddenToggle).toHaveAttribute('aria-pressed', 'false')
  })

  it('inverts is_active when the toggle is clicked', async () => {
    await renderPage()

    fireEvent.click(screen.getByRole('button', { name: 'Hide Python' }))

    await waitFor(() =>
      expect(updateCategoryMock).toHaveBeenCalledWith(1, { is_active: false }, 'tok')
    )
  })
})
