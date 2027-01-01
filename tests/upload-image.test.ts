import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

/** Load a fresh copy of the module so BASE_URL picks up the stubbed env var. */
async function loadClient(baseUrl = 'https://logicemb.onrender.com/api/v1') {
  vi.resetModules()
  vi.stubEnv('NEXT_PUBLIC_API_URL', baseUrl)
  return import('@/lib/api-client')
}

describe('uploadImage', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn())
  })

  afterEach(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
  })

  it('POSTs the file to /uploads/image with a bearer token and returns the Cloudinary url', async () => {
    const { uploadImage } = await loadClient()
    ;(fetch as unknown as ReturnType<typeof vi.fn>).mockResolvedValue(
      new Response(
        JSON.stringify({
          success: true,
          message: 'Uploaded',
          data: { url: 'https://res.cloudinary.com/xkbv02xw/image/upload/abc.png' },
        }),
        { status: 200 }
      )
    )

    const file = new File(['x'], 'photo.png', { type: 'image/png' })
    const url = await uploadImage(file, 'tok')

    expect(url).toBe('https://res.cloudinary.com/xkbv02xw/image/upload/abc.png')

    const [calledUrl, init] = (fetch as unknown as ReturnType<typeof vi.fn>).mock.calls[0]
    expect(calledUrl).toBe('https://logicemb.onrender.com/api/v1/uploads/image')
    expect(init.method).toBe('POST')
    expect(init.headers.Authorization).toBe('Bearer tok')
    expect(init.body).toBeInstanceOf(FormData)
    expect((init.body as FormData).get('file')).toBe(file)
  })

  it('throws an ApiError carrying the server detail on a non-ok response', async () => {
    const { uploadImage, ApiError } = await loadClient()
    ;(fetch as unknown as ReturnType<typeof vi.fn>).mockResolvedValue(
      new Response(JSON.stringify({ detail: 'Image storage is not configured' }), { status: 503 })
    )

    const file = new File(['x'], 'photo.png', { type: 'image/png' })

    const error = await uploadImage(file, 'tok').catch((e) => e)

    expect(error).toBeInstanceOf(ApiError)
    expect(error).toMatchObject({
      name: 'ApiError',
      status: 503,
      message: 'Image storage is not configured',
    })
  })

  it('throws a helpful error and skips the request when the API URL is missing', async () => {
    const { uploadImage } = await loadClient('')

    const file = new File(['x'], 'photo.png', { type: 'image/png' })

    await expect(uploadImage(file, 'tok')).rejects.toThrow(/API is not configured/i)
    expect(fetch).not.toHaveBeenCalled()
  })
})
