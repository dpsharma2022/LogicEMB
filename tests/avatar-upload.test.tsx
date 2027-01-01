import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { render, fireEvent, waitFor } from '@testing-library/react'

const { mockUser } = vi.hoisted(() => ({
  mockUser: {
    id: 1,
    full_name: 'Ada Lovelace',
    email: 'ada@example.com',
    role: 'member',
    avatar_url: null as string | null,
  },
}))

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn(), replace: vi.fn() }) }))
vi.mock('@/lib/contexts/auth-context', () => ({
  useAuth: () => ({ user: mockUser, token: 'tok', isLoading: false, signIn: vi.fn(), signOut: vi.fn() }),
}))
vi.mock('@/lib/hooks/useRequireAuth', () => ({
  useRequireAuth: () => ({ user: mockUser, token: 'tok', isLoading: false, isAuthenticated: true }),
}))
vi.mock('@/lib/api-client', () => ({
  BASE_URL: 'https://api.test/api/v1',
  apiRequest: vi.fn(),
  absoluteUploadUrl: (url: string) => url,
  uploadImage: vi.fn(),
  ApiError: class ApiError extends Error {
    status: number
    constructor(status: number, message: string) {
      super(message)
      this.status = status
      this.name = 'ApiError'
    }
  },
}))

import SettingsPage from '@/app/settings/page'

describe('Settings — avatar upload wiring', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn())
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    localStorage.clear()
  })

  it('uploads the selected file to the avatar endpoint with a bearer token', async () => {
    ;(fetch as unknown as ReturnType<typeof vi.fn>).mockResolvedValue(
      new Response(
        JSON.stringify({ success: true, message: 'ok', data: { avatar_url: 'https://res.cloudinary.com/xkbv02xw/image/upload/av.png' } }),
        { status: 200 }
      )
    )

    const { container } = render(<SettingsPage />)
    const input = container.querySelector('input[type="file"]') as HTMLInputElement
    expect(input).not.toBeNull()

    fireEvent.change(input, { target: { files: [new File(['x'], 'avatar.png', { type: 'image/png' })] } })

    await waitFor(() => expect(fetch).toHaveBeenCalled())
    const [calledUrl, init] = (fetch as unknown as ReturnType<typeof vi.fn>).mock.calls[0]
    expect(calledUrl).toBe('https://api.test/api/v1/users/profile/avatar')
    expect(init.method).toBe('PUT')
    expect(init.headers.Authorization).toBe('Bearer tok')
    expect(init.body).toBeInstanceOf(FormData)
  })

  it('shows a success toast and renders the new avatar after upload', async () => {
    ;(fetch as unknown as ReturnType<typeof vi.fn>).mockResolvedValue(
      new Response(
        JSON.stringify({ success: true, message: 'ok', data: { avatar_url: 'https://res.cloudinary.com/xkbv02xw/image/upload/av.png' } }),
        { status: 200 }
      )
    )

    const { container, findByText, findByAltText } = render(<SettingsPage />)
    const input = container.querySelector('input[type="file"]') as HTMLInputElement
    fireEvent.change(input, { target: { files: [new File(['x'], 'avatar.png', { type: 'image/png' })] } })

    expect(await findByText('Profile photo updated.')).toBeInTheDocument()
    expect(await findByAltText('Profile photo')).toHaveAttribute(
      'src',
      'https://res.cloudinary.com/xkbv02xw/image/upload/av.png'
    )
  })

  it('surfaces the server detail in an error toast on failure', async () => {
    ;(fetch as unknown as ReturnType<typeof vi.fn>).mockResolvedValue(
      new Response(JSON.stringify({ detail: 'Image too large' }), { status: 413 })
    )

    const { container, findByText } = render(<SettingsPage />)
    const input = container.querySelector('input[type="file"]') as HTMLInputElement
    fireEvent.change(input, { target: { files: [new File(['x'], 'avatar.png', { type: 'image/png' })] } })

    expect(await findByText('Image too large')).toBeInTheDocument()
  })
})
