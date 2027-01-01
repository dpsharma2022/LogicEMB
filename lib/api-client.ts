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
