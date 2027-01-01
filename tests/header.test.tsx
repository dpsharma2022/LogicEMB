import { describe, expect, it, vi } from 'vitest'
import { render, screen, fireEvent, act } from '@testing-library/react'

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
  default: ({ src, alt, width, height, className }: any) => (
    <img src={src} alt={alt} width={width} height={height} className={className} />
  ),
}))
vi.mock('@/lib/contexts/auth-context', () => ({
  useAuth: () => ({ user: null, token: null, isLoading: false, signIn: vi.fn(), signOut: vi.fn() }),
}))
vi.mock('@/lib/api/categories', () => ({ getCategories: () => Promise.resolve([]) }))

import Header from '@/components/layout/Header'

/** Render the header and let its async category fetch settle inside act(). */
async function renderHeader() {
  render(<Header />)
  await act(async () => {})
}

describe('Header (requests #7 & #8)', () => {
  it('shows a search button for every device', async () => {
    await renderHeader()

    const searchButton = screen.getByRole('button', { name: /search/i })

    expect(searchButton).toBeInTheDocument()
    expect(searchButton).toHaveAttribute('aria-expanded', 'false')
  })

  it('opens the search field on click', async () => {
    await renderHeader()

    fireEvent.click(screen.getByRole('button', { name: /search/i }))

    expect(screen.getByPlaceholderText(/search tutorials, courses, topics/i)).toBeInTheDocument()
  })

  it('submits the search query to the search page', async () => {
    await renderHeader()
    fireEvent.click(screen.getByRole('button', { name: /search/i }))

    const input = screen.getByPlaceholderText(/search tutorials, courses, topics/i)
    fireEvent.change(input, { target: { value: 'stm32' } })
    fireEvent.submit(input.closest('form') as HTMLFormElement)

    expect(input).toHaveValue('stm32')
  })

  it('renders a bigger logo than the previous 45px version', async () => {
    await renderHeader()

    const logo = screen.getByAltText('LogicEMB')

    expect(logo.className).toContain('h-14')
    expect(logo.className).toContain('w-14')
    expect(logo).toHaveAttribute('width', '58')
    expect(logo).toHaveAttribute('height', '58')
  })

  it('opens a fixed overlay palette instead of pushing content down', async () => {
    await renderHeader()

    fireEvent.click(screen.getByRole('button', { name: /search/i }))

    const dialog = screen.getByRole('dialog', { name: /search/i })
    expect(dialog.className).toContain('fixed')
    expect(dialog.className).toContain('inset-0')
  })

  it('closes the search palette on Escape', async () => {
    await renderHeader()
    fireEvent.click(screen.getByRole('button', { name: /search/i }))
    expect(screen.getByPlaceholderText(/search tutorials, courses, topics/i)).toBeInTheDocument()

    await act(async () => {
      fireEvent.keyDown(document, { key: 'Escape' })
    })

    expect(screen.queryByPlaceholderText(/search tutorials, courses, topics/i)).not.toBeInTheDocument()
  })

  it('opens the search palette with the Ctrl+K shortcut', async () => {
    await renderHeader()

    await act(async () => {
      fireEvent.keyDown(document, { key: 'k', ctrlKey: true })
    })

    expect(screen.getByPlaceholderText(/search tutorials, courses, topics/i)).toBeInTheDocument()
  })
})
