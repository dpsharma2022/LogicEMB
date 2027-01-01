export const BASE_URL = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, '')

/**
 * Turn a backend-relative upload path (e.g. `/uploads/image/7`) into the absolute
 * URL that gets persisted and rendered on public pages. Already-absolute URLs are
 * returned untouched. The path is appended to the configured BASE_URL, which already
 * carries the `/api/v1` prefix the backend serves uploads under.
 */
export function absoluteUploadUrl(url: string): string {
  if (!url || /^https?:\/\//i.test(url)) return url
  const base = BASE_URL ?? ''
  return `${base}${url.startsWith('/') ? url : `/${url}`}`
}

export class ApiError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
    this.name = 'ApiError'
  }
}

export async function apiRequest<T>(
  path: string,
  options?: RequestInit & { token?: string }
): Promise<T> {
  const { token, ...init } = options ?? {}

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(init.headers as Record<string, string> | undefined),
  }

  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }

  if (!BASE_URL) throw new Error('API is not configured. Set NEXT_PUBLIC_API_URL and restart the web server.')

  const response = await fetch(`${BASE_URL}${path.startsWith('/') ? path : `/${path}`}`, {
    ...init,
    headers,
  })

  if (!response.ok) {
    let message = response.statusText
    try {
      const body = await response.json()
      message = body?.detail ?? body?.message ?? message
    } catch {
      // keep statusText as message
    }

    // On 401 — clear stored auth so user gets sent to login
    if (response.status === 401 && token && typeof window !== 'undefined') {
      localStorage.removeItem('logicemb_token')
      localStorage.removeItem('logicemb_user')
      localStorage.removeItem('logicemb_token_expiry')
      window.dispatchEvent(new Event('logicemb:auth-invalid'))
    }

    throw new ApiError(response.status, message)
  }

  if (response.status === 204) {
    return undefined as T
  }

  return response.json() as Promise<T>
}

/**
 * Upload an image to the admin upload endpoint and return the Cloudinary
 * absolute URL the backend stores. Admin-only; the token must belong to an
 * admin or super_admin account.
 */
export async function uploadImage(file: File, token: string): Promise<string> {
  if (!BASE_URL) throw new Error('API is not configured. Set NEXT_PUBLIC_API_URL and restart the web server.')

  const body = new FormData()
  body.append('file', file)

  const response = await fetch(`${BASE_URL}/uploads/image`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body,
  })

  if (!response.ok) {
    let message = 'Upload failed'
    try {
      const errorBody = await response.json()
      message = errorBody?.detail || errorBody?.message || message
    } catch {
      // keep the default message
    }

    throw new ApiError(response.status, message)
  }

  const result = await response.json().catch(() => null)
  const url = result?.data?.url
  if (!url) throw new ApiError(response.status, 'The server did not return an image URL.')

  return url
}
