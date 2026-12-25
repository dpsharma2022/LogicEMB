import { NextRequest, NextResponse } from 'next/server'
import fs from 'fs'
import path from 'path'
import { requireAdmin } from '@/lib/server/admin-auth'

const MESSAGES_FILE = path.join(process.cwd(), 'server', 'data', 'contact-messages.json')

// Email validation regex
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

type ContactMessage = {
  id: string
  name: string
  email: string
  subject: string
  category: string
  message: string
  submittedAt: string
  status: 'new' | 'read' | 'replied'
}

// Ensure file exists
function ensureFileExists() {
  const dir = path.dirname(MESSAGES_FILE)
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true })
  }
  if (!fs.existsSync(MESSAGES_FILE)) {
    fs.writeFileSync(MESSAGES_FILE, JSON.stringify([]))
  }
}

// Read messages
function readMessages(): ContactMessage[] {
  ensureFileExists()
  const data = fs.readFileSync(MESSAGES_FILE, 'utf-8')
  return JSON.parse(data)
}

// Write messages
function writeMessages(messages: ContactMessage[]) {
  ensureFileExists()
  fs.writeFileSync(MESSAGES_FILE, JSON.stringify(messages, null, 2))
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return NextResponse.json({ error: 'Invalid request body' }, { status: 400 })
    }
    const { name, email, subject, category, message } = body

    // Validate required fields
    if (!name || typeof name !== 'string' || name.trim().length === 0) {
      return NextResponse.json(
        { error: 'Name is required' },
        { status: 400 }
      )
    }
    if (name.length > 120) return NextResponse.json({ error: 'Name must be 120 characters or fewer' }, { status: 400 })

    if (!email || typeof email !== 'string' || !EMAIL_REGEX.test(email)) {
      return NextResponse.json(
        { error: 'Valid email is required' },
        { status: 400 }
      )
    }
    if (email.length > 254) return NextResponse.json({ error: 'Email is too long' }, { status: 400 })

    if (!subject || typeof subject !== 'string' || subject.trim().length === 0) {
      return NextResponse.json(
        { error: 'Subject is required' },
        { status: 400 }
      )
    }
    if (subject.length > 200) return NextResponse.json({ error: 'Subject must be 200 characters or fewer' }, { status: 400 })

    if (!message || typeof message !== 'string' || message.trim().length === 0) {
      return NextResponse.json(
        { error: 'Message is required' },
        { status: 400 }
      )
    }
    if (message.length > 10000) return NextResponse.json({ error: 'Message must be 10,000 characters or fewer' }, { status: 400 })

    // Read existing messages
    const messages = readMessages()

    // Create new message
    const newMessage: ContactMessage = {
      id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      name: name.trim(),
      email: email.toLowerCase().trim(),
      subject: subject.trim(),
      category: typeof category === 'string' && category.trim() ? category.trim().slice(0, 80) : 'general',
      message: message.trim(),
      submittedAt: new Date().toISOString(),
      status: 'new',
    }

    messages.push(newMessage)
    writeMessages(messages)

    // Log to console for now (in production, would send email)
    console.log('\n New Contact Message:')
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
    console.log(`From: ${newMessage.name} <${newMessage.email}>`)
    console.log(`Category: ${newMessage.category}`)
    console.log(`Subject: ${newMessage.subject}`)
    console.log(`Message:\n${newMessage.message}`)
    console.log(`Time: ${new Date(newMessage.submittedAt).toLocaleString()}`)
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n')

    return NextResponse.json({
      message: 'Message sent successfully! We\'ll get back to you within 24 hours.',
      messageId: newMessage.id,
    }, { status: 201 })

  } catch (error) {
    if (error instanceof SyntaxError) {
      return NextResponse.json({ error: 'Invalid request body' }, { status: 400 })
    }
    console.error('Contact form submission error:', error)
    return NextResponse.json(
      { error: 'Failed to send message. Please try again.' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  const auth = await requireAdmin(request)
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status })
  try {
    const messages = readMessages()
    return NextResponse.json({
      count: messages.length,
      messages: messages.sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime()),
    }, { headers: { 'Cache-Control': 'private, no-store' } })
  } catch {
    return NextResponse.json({ error: 'Failed to fetch messages' }, { status: 500 })
  }
}
