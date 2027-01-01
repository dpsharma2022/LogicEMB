import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

/** Load a fresh copy of the module so BASE_URL picks up the stubbed env var. */
async function loadClient(baseUrl = 'https://api.test') {
  vi.resetModules()
  vi.stubEnv('NEXT_PUBLIC_API_URL', baseUrl)
  return import('@/lib/api-client')
}

describe('apiRequest', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn())
  })

  afterEach(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
    localStorage.clear()
  })

  it('joins the configured base URL with the request path', async () => {
    const { apiRequest } = await loadClient('https://api.test/')
    ;(fetch as unknown as ReturnType<typeof vi.fn>).mockResolvedValue(
      new Response(JSON.stringify({ ok: true }), { status: 200 })
    )

    const result = await apiRequest('/users/profile')

    expect(fetch).toHaveBeenCalledWith('https://api.test/users/profile', expect.anything())
    expect(result).toEqual({ ok: true })
  })

  it('adds a bearer token when one is supplied', async () => {
    const { apiRequest } = await loadClient()
    ;(fetch as unknown as ReturnType<typeof vi.fn>).mockResolvedValue(new Response('{}', { status: 200 }))

    await apiRequest('/users/profile', { token: 'abc123' })

    const [, init] = (fetch as unknown as ReturnType<typeof vi.fn>).mock.calls[0]
    expect(init.headers.Authorization).toBe('Bearer abc123')
  })

  it('returns undefined for 204 responses', async () => {
    const { apiRequest } = await loadClient()
    ;(fetch as unknown as ReturnType<typeof vi.fn>).mockResolvedValue(new Response(null, { status: 204 }))

    await expect(apiRequest('/visitors/count', { method: 'DELETE' })).resolves.toBeUndefined()
  })

  it('surfaces the server message through ApiError', async () => {
    const { apiRequest, ApiError } = await loadClient()
    ;(fetch as unknown as ReturnType<typeof vi.fn>).mockResolvedValue(
      new Response(JSON.stringify({ detail: 'Invalid or expired OTP' }), { status: 400 })
    )

    await expect(apiRequest('/auth/reset-password', { method: 'POST' })).rejects.toMatchObject({
      name: 'ApiError',
      status: 400,
      message: 'Invalid or expired OTP',
    })
    await expect(apiRequest('/auth/reset-password', { method: 'POST' })).rejects.toBeInstanceOf(ApiError)
  })

  it('clears stored auth and notifies the app on 401', async () => {
    localStorage.setItem('logicemb_token', 'stale')
    localStorage.setItem('logicemb_user', '{"id":1}')
    const { apiRequest, ApiError } = await loadClient()
    ;(fetch as unknown as ReturnType<typeof vi.fn>).mockResolvedValue(
      new Response(JSON.stringify({ detail: 'Invalid or expired token' }), { status: 401 })
    )
    const listener = vi.fn()
    window.addEventListener('logicemb:auth-invalid', listener)

    await expect(apiRequest('/users/profile', { token: 'stale' })).rejects.toBeInstanceOf(ApiError)

    expect(localStorage.getItem('logicemb_token')).toBeNull()
    expect(localStorage.getItem('logicemb_user')).toBeNull()
    expect(listener).toHaveBeenCalledTimes(1)
    window.removeEventListener('logicemb:auth-invalid', listener)
  })

  it('throws a helpful error when the API URL is missing', async () => {
    const { apiRequest } = await loadClient('')

    await expect(apiRequest('/users/profile')).rejects.toThrow(/API is not configured/i)
    expect(fetch).not.toHaveBeenCalled()
  })
})
