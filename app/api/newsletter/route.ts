import { NextRequest, NextResponse } from 'next/server'
import fs from 'fs'
import path from 'path'
import { requireAdmin } from '@/lib/server/admin-auth'

const SUBSCRIPTIONS_FILE = path.join(process.cwd(), 'server', 'data', 'newsletter-subscriptions.json')

// Email validation regex
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

type Subscription = {
  email: string
  subscribedAt: string
  interests?: string[]
}

// Ensure file exists
function ensureFileExists() {
  const dir = path.dirname(SUBSCRIPTIONS_FILE)
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true })
  }
  if (!fs.existsSync(SUBSCRIPTIONS_FILE)) {
    fs.writeFileSync(SUBSCRIPTIONS_FILE, JSON.stringify([]))
  }
}

// Read subscriptions
function readSubscriptions(): Subscription[] {
  ensureFileExists()
  const data = fs.readFileSync(SUBSCRIPTIONS_FILE, 'utf-8')
  return JSON.parse(data)
}

// Write subscriptions
function writeSubscriptions(subscriptions: Subscription[]) {
  ensureFileExists()
  fs.writeFileSync(SUBSCRIPTIONS_FILE, JSON.stringify(subscriptions, null, 2))
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return NextResponse.json({ error: 'Invalid request body' }, { status: 400 })
    }
    const { email, interests } = body

    // Validate email
    if (!email || typeof email !== 'string') {
      return NextResponse.json(
        { error: 'Email is required' },
        { status: 400 }
      )
    }

    const normalizedEmail = email.trim().toLowerCase()
    if (email.length > 254 || !EMAIL_REGEX.test(normalizedEmail)) {
      return NextResponse.json(
        { error: 'Invalid email format' },
        { status: 400 }
      )
    }
    if (interests !== undefined && (!Array.isArray(interests) || interests.length > 20 || interests.some((interest: unknown) => typeof interest !== 'string' || interest.length > 80))) {
      return NextResponse.json({ error: 'Invalid interests' }, { status: 400 })
    }

    // Read existing subscriptions
    const subscriptions = readSubscriptions()

    // Check for duplicates
    const existingIndex = subscriptions.findIndex(
      (sub) => sub.email.toLowerCase() === normalizedEmail
    )

    if (existingIndex !== -1) {
      // Update existing subscription
      subscriptions[existingIndex] = {
        email: normalizedEmail,
        subscribedAt: subscriptions[existingIndex].subscribedAt,
        interests: interests || subscriptions[existingIndex].interests,
      }
      writeSubscriptions(subscriptions)
      
      return NextResponse.json({
        message: 'Subscription preferences updated!',
        subscription: subscriptions[existingIndex],
      })
    }

    // Add new subscription
    const newSubscription: Subscription = {
      email: normalizedEmail,
      subscribedAt: new Date().toISOString(),
      interests,
    }

    subscriptions.push(newSubscription)
    writeSubscriptions(subscriptions)

    return NextResponse.json({
      message: 'Successfully subscribed to newsletter!',
      subscription: newSubscription,
    }, { status: 201 })

  } catch (error) {
    if (error instanceof SyntaxError) {
      return NextResponse.json({ error: 'Invalid request body' }, { status: 400 })
    }
    console.error('Newsletter subscription error:', error)
    return NextResponse.json(
      { error: 'Failed to process subscription' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  const auth = await requireAdmin(request)
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status })
  try {
    const subscriptions = readSubscriptions()
    return NextResponse.json({ count: subscriptions.length, subscriptions }, {
      headers: { 'Cache-Control': 'private, no-store' },
    })
  } catch {
    return NextResponse.json({ error: 'Failed to fetch subscriptions' }, { status: 500 })
  }
}
