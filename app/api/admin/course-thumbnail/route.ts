import { randomUUID } from 'crypto'
import { mkdir, writeFile } from 'fs/promises'
import path from 'path'
import { NextRequest, NextResponse } from 'next/server'

export const runtime = 'nodejs'

const MIME_EXTENSIONS: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
}
const MAX_FILE_SIZE = 5 * 1024 * 1024

export async function POST(request: NextRequest) {
  const authorization = request.headers.get('authorization')
  if (!authorization?.startsWith('Bearer ')) {
    return NextResponse.json({ error: 'Admin authentication required.' }, { status: 401 })
  }

  const apiUrl = process.env.NEXT_PUBLIC_API_URL
  if (!apiUrl) return NextResponse.json({ error: 'API is not configured.' }, { status: 503 })

  try {
    const normalizedApiUrl = apiUrl.replace(/\/$/, '')
    const profileUrl = normalizedApiUrl.endsWith('/api/v1')
      ? `${normalizedApiUrl}/users/profile`
      : `${normalizedApiUrl}/api/v1/users/profile`
    const profileResponse = await fetch(profileUrl, {
      headers: { Authorization: authorization },
      cache: 'no-store',
    })
    if (!profileResponse.ok) return NextResponse.json({ error: 'Admin authentication failed.' }, { status: 401 })
    const profile = await profileResponse.json()
    if (profile?.data?.role !== 'admin') {
      return NextResponse.json({ error: 'Only admins can upload course thumbnails.' }, { status: 403 })
    }

    const formData = await request.formData()
    const file = formData.get('file')
    if (!(file instanceof File)) return NextResponse.json({ error: 'Choose an image to upload.' }, { status: 400 })
    const extension = MIME_EXTENSIONS[file.type]
    if (!extension) return NextResponse.json({ error: 'Use a JPG, PNG, WebP or GIF image.' }, { status: 400 })
    if (file.size > MAX_FILE_SIZE) return NextResponse.json({ error: 'Image must be 5 MB or smaller.' }, { status: 413 })
    if (file.size === 0) return NextResponse.json({ error: 'The selected image is empty.' }, { status: 400 })

    const uploadDirectory = path.join(process.cwd(), 'public', 'course-thumbnails')
    const filename = `${randomUUID()}${extension}`
    await mkdir(uploadDirectory, { recursive: true })
    await writeFile(path.join(uploadDirectory, filename), Buffer.from(await file.arrayBuffer()))

    return NextResponse.json({ url: `/course-thumbnails/${filename}` })
  } catch {
    return NextResponse.json({ error: 'Could not upload the image.' }, { status: 500 })
  }
}
