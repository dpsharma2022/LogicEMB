import { NextRequest } from 'next/server'

type AdminAuthResult = { ok: true } | { ok: false; status: 401 | 403 | 503; error: string }

/** Backend admin roles — keep in sync with `ADMIN_ROLES` in server/app/core/dependencies.py. */
const ADMIN_ROLES = ['admin', 'super_admin']

/** Verify an incoming bearer token against the API before exposing admin data. */
export async function requireAdmin(request: NextRequest): Promise<AdminAuthResult> {
  const authorization = request.headers.get('authorization')
  if (!authorization?.startsWith('Bearer ') || authorization.length <= 7) {
    return { ok: false, status: 401, error: 'Admin authentication required.' }
  }

  const apiUrl = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, '')
  if (!apiUrl) return { ok: false, status: 503, error: 'API is not configured.' }

  const profileUrl = apiUrl.endsWith('/api/v1')
    ? `${apiUrl}/users/profile`
    : `${apiUrl}/api/v1/users/profile`

  try {
    const response = await fetch(profileUrl, {
      headers: { Authorization: authorization },
      cache: 'no-store',
      signal: AbortSignal.timeout(8000),
    })
    if (!response.ok) return { ok: false, status: 401, error: 'Admin authentication failed.' }
    const profile = await response.json()
    if (!ADMIN_ROLES.includes(profile?.data?.role)) {
      return { ok: false, status: 403, error: 'Admin access required.' }
    }
    return { ok: true }
  } catch {
    return { ok: false, status: 503, error: 'Could not verify admin access.' }
  }
}
