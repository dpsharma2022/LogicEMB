import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'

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
vi.mock('@/lib/api/auth', () => ({ login: vi.fn() }))
vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }))
vi.mock('next/link', () => ({
  __esModule: true,
  default: ({ href, children, ...rest }: any) => (
    <a href={typeof href === 'string' ? href : '#'} {...rest}>
      {children}
    </a>
  ),
}))
vi.mock('next/image', () => ({
  __esModule: true,
  default: ({ src, alt }: any) => <img src={src} alt={alt} />,
}))

import ForgotPasswordPage from '@/app/forgot-password/page'
import AdminLoginPage from '@/app/admin/logicemb-control-panel/page'

describe('ForgotPasswordPage — unified reset flow (request #4)', () => {
  beforeEach(() => apiRequestMock.mockReset())

  it('reveals the OTP box on the same page right after sending the OTP', async () => {
    apiRequestMock.mockResolvedValue({ success: true, message: 'OTP sent' })
    render(<ForgotPasswordPage />)

    fireEvent.change(screen.getByLabelText(/email address/i), { target: { value: 'student@example.com' } })
    fireEvent.click(screen.getByRole('button', { name: /send reset otp/i }))

    await waitFor(() =>
      expect(apiRequestMock).toHaveBeenCalledWith('/auth/forgot-password', expect.anything())
    )
    expect(await screen.findByLabelText(/otp code/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/new password/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/confirm password/i)).toBeInTheDocument()
  })

  it('never sends the user to a separate reset-password page', async () => {
    apiRequestMock.mockResolvedValue({ success: true, message: 'OTP sent' })
    render(<ForgotPasswordPage />)

    fireEvent.change(screen.getByLabelText(/email address/i), { target: { value: 'student@example.com' } })
    fireEvent.click(screen.getByRole('button', { name: /send reset otp/i }))
    await screen.findByLabelText(/otp code/i)

    expect(document.querySelectorAll('a[href*="reset-password"]')).toHaveLength(0)
  })

  it('validates that the passwords match before calling the API', async () => {
    apiRequestMock.mockResolvedValue({ success: true })
    render(<ForgotPasswordPage />)

    fireEvent.change(screen.getByLabelText(/email address/i), { target: { value: 'student@example.com' } })
    fireEvent.click(screen.getByRole('button', { name: /send reset otp/i }))
    await screen.findByLabelText(/otp code/i)

    fireEvent.change(screen.getByLabelText(/otp code/i), { target: { value: '123456' } })
    fireEvent.change(screen.getByLabelText(/new password/i), { target: { value: 'Password123' } })
    fireEvent.change(screen.getByLabelText(/confirm password/i), { target: { value: 'Password999' } })
    fireEvent.click(screen.getByRole('button', { name: /^reset password$/i }))

    expect(await screen.findByText(/passwords do not match/i)).toBeInTheDocument()
    expect(apiRequestMock).not.toHaveBeenCalledWith('/auth/reset-password', expect.anything())
  })
})

describe('AdminLoginPage — admin reset without email (request #5)', () => {
  beforeEach(() => apiRequestMock.mockReset())

  it('asks for no email and lands on the OTP box on the same page', async () => {
    apiRequestMock.mockResolvedValue({ message: 'OTP sent to the registered admin email. Please check the inbox.' })
    render(<AdminLoginPage />)

    fireEvent.click(screen.getByRole('button', { name: /forgot password/i }))

    // No email input anywhere in the admin reset flow.
    expect(screen.queryByPlaceholderText('admin@logicemb.com')).toBeNull()
    expect(screen.getByRole('button', { name: /send reset otp/i })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /send reset otp/i }))

    await waitFor(() =>
      expect(apiRequestMock).toHaveBeenCalledWith('/auth/admin/forgot-password', expect.anything())
    )
    expect(await screen.findByText(/enter otp & new password/i)).toBeInTheDocument()
  })

  it('submits the OTP and new password without ever sending an email', async () => {
    apiRequestMock.mockResolvedValue({ message: 'ok' })
    render(<AdminLoginPage />)

    fireEvent.click(screen.getByRole('button', { name: /forgot password/i }))
    fireEvent.click(screen.getByRole('button', { name: /send reset otp/i }))
    await screen.findByText(/enter otp & new password/i)

    fireEvent.change(screen.getByPlaceholderText('------'), { target: { value: '123456' } })
    fireEvent.change(screen.getByPlaceholderText('Min. 8 characters'), { target: { value: 'NewAdminPass1' } })
    fireEvent.change(screen.getByPlaceholderText('Confirm your new password'), {
      target: { value: 'NewAdminPass1' },
    })
    fireEvent.click(screen.getByRole('button', { name: /^reset password$/i }))

    await waitFor(() =>
      expect(apiRequestMock).toHaveBeenCalledWith(
        '/auth/admin/reset-password',
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify({ otp: '123456', new_password: 'NewAdminPass1' }),
        })
      )
    )
  })
})
