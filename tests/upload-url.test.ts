import { afterEach, describe, expect, it, vi } from 'vitest'

/** Load a fresh copy of the module so BASE_URL picks up the stubbed env var. */
async function loadClient(baseUrl = 'https://logicemb.onrender.com/api/v1') {
  vi.resetModules()
  vi.stubEnv('NEXT_PUBLIC_API_URL', baseUrl)
  return import('@/lib/api-client')
}

describe('absoluteUploadUrl', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('turns a relative upload path into an absolute URL under the API base path', async () => {
    const { absoluteUploadUrl } = await loadClient()

    expect(absoluteUploadUrl('/uploads/image/7')).toBe('https://logicemb.onrender.com/api/v1/uploads/image/7')
  })

  it('keeps the full configured base URL (including /api/v1) when resolving uploads', async () => {
    const { absoluteUploadUrl } = await loadClient('https://example.com/api/v1/')

    expect(absoluteUploadUrl('/uploads/image/42')).toBe('https://example.com/api/v1/uploads/image/42')
  })

  it('returns an already-absolute URL unchanged', async () => {
    const { absoluteUploadUrl } = await loadClient()

    expect(absoluteUploadUrl('https://cdn.example.com/a.png')).toBe('https://cdn.example.com/a.png')
    expect(absoluteUploadUrl('http://cdn.example.com/a.png')).toBe('http://cdn.example.com/a.png')
  })
})
