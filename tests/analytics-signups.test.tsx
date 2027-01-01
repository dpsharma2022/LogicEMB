import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, fireEvent, waitFor, within, act } from '@testing-library/react'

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

import AnalyticsPage from '@/app/admin/analytics/page'

/** Backend stores created_at as local "YYYY-MM-DD HH:MM:SS". */
function backendTimestamp(daysAgo: number) {
  const date = new Date()
  date.setDate(date.getDate() - daysAgo)
  date.setHours(12, 0, 0, 0)
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
}

function signup(id: number, daysAgo: number) {
  return {
    id,
    full_name: `Learner ${id}`,
    email: `learner${id}@logicemb.com`,
    role: 'user',
    created_at: backendTimestamp(daysAgo),
  }
}

// 2 today, 1 yesterday, 1 three days ago, 1 ten days ago, 1 forty days ago.
const users = [
  signup(1, 0),
  signup(2, 0),
  signup(3, 1),
  signup(4, 3),
  signup(5, 10),
  signup(6, 40),
]

async function renderPage() {
  render(<AnalyticsPage />)
  await act(async () => {})
}

describe('Analytics new signups metrics', () => {
  beforeEach(() => {
    apiRequestMock.mockReset()
    apiRequestMock.mockImplementation((path: string) => {
      if (path === '/courses/') return Promise.resolve([])
      if (path === '/users/admin/list') return Promise.resolve({ data: users })
      return Promise.resolve(null)
    })
  })

  it('shows the new signups section with today, week and month counts', async () => {
    await renderPage()

    expect(screen.getByText('New signups')).toBeInTheDocument()

    const today = await screen.findByRole('button', { name: /show new signups for today/i })
    const week = screen.getByRole('button', { name: /show new signups for this week/i })
    const month = screen.getByRole('button', { name: /show new signups for this month/i })

    expect(within(today).getByText('2')).toBeInTheDocument()
    expect(within(week).getByText('4')).toBeInTheDocument()
    expect(within(month).getByText('5')).toBeInTheDocument()
  })

  it('compares each period against the previous one', async () => {
    await renderPage()

    await waitFor(() => expect(screen.getByText('+1 vs yesterday')).toBeInTheDocument())
    expect(screen.getByText('+3 vs previous 7 days')).toBeInTheDocument()
    expect(screen.getByText('+4 vs previous 30 days')).toBeInTheDocument()
  })

  it('defaults to today and lets an admin switch the focused period', async () => {
    await renderPage()

    const today = await screen.findByRole('button', { name: /show new signups for today/i })
    const week = screen.getByRole('button', { name: /show new signups for this week/i })

    expect(today).toHaveAttribute('aria-pressed', 'true')
    expect(week).toHaveAttribute('aria-pressed', 'false')

    fireEvent.click(week)

    expect(week).toHaveAttribute('aria-pressed', 'true')
    expect(today).toHaveAttribute('aria-pressed', 'false')
  })
})
