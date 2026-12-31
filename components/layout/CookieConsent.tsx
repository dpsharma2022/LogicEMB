'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { BASE_URL } from '@/lib/api-client'

const CONSENT_KEY = 'logicemb_cookie_choice'
const VISITOR_KEY = 'logicemb_visitor_id'

function browserName() {
  const ua = navigator.userAgent
  if (/Edg\//.test(ua)) return 'Edge'
  if (/Firefox\//.test(ua)) return 'Firefox'
  if (/Chrome\//.test(ua)) return 'Chrome'
  if (/Safari\//.test(ua)) return 'Safari'
  return 'Other'
}

export default function CookieConsent() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const consent = localStorage.getItem(CONSENT_KEY)
    setVisible(consent === null)
    const existingVisitorId = localStorage.getItem(VISITOR_KEY)
    if (consent === 'accepted' && existingVisitorId && BASE_URL) {
      void fetch(`${BASE_URL}/visitors/count`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ visitor_id: existingVisitorId, landing_page: `${location.pathname}${location.search}`, referrer: document.referrer || null, browser: browserName(), language: navigator.language, timezone: Intl.DateTimeFormat().resolvedOptions().timeZone, screen_size: `${screen.width}x${screen.height}` }),
      }).catch(() => undefined)
    }
    const openPreferences = () => setVisible(true)
    window.addEventListener('logicemb:cookie-preferences', openPreferences)
    return () => window.removeEventListener('logicemb:cookie-preferences', openPreferences)
  }, [])

  const choose = async (accepted: boolean) => {
    localStorage.setItem(CONSENT_KEY, accepted ? 'accepted' : 'essential')
    setVisible(false)
    if (!accepted) {
      localStorage.removeItem(VISITOR_KEY)
      return
    }
    if (!BASE_URL) return

    let visitorId = localStorage.getItem(VISITOR_KEY)
    if (!visitorId) {
      visitorId = crypto.randomUUID()
      localStorage.setItem(VISITOR_KEY, visitorId)
    }
    try {
      await fetch(`${BASE_URL}/visitors/count`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          visitor_id: visitorId,
          landing_page: `${location.pathname}${location.search}`,
          referrer: document.referrer || null,
          browser: browserName(),
          language: navigator.language,
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
          screen_size: `${screen.width}x${screen.height}`,
        }),
      })
    } catch {
      // Consent remains saved; a later visit can retry registration.
    }
  }

  if (!visible) return null
  return (
    <aside role="dialog" aria-label="Cookie preferences" className="fixed inset-x-4 bottom-4 z-[100] mx-auto max-w-3xl rounded-2xl border border-gray-200 bg-white p-5 shadow-2xl sm:flex sm:items-center sm:gap-6">
      <div className="flex-1">
        <h2 className="font-bold text-[#071A30]">Cookie preferences</h2>
        <p className="mt-1 text-sm text-gray-600">Essential storage keeps the site working. With your consent, we also record an anonymous visit ID and basic browser, language, screen, and referral details. We do not collect your name from a visit.</p>
        <Link href="/privacy" className="mt-2 inline-block text-xs font-medium text-[#E65100] underline">Privacy details</Link>
      </div>
      <div className="mt-4 flex shrink-0 gap-2 sm:mt-0">
        <button onClick={() => void choose(false)} className="rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-700">Essential only</button>
        <button onClick={() => void choose(true)} className="rounded-lg bg-[#E65100] px-3 py-2 text-sm font-semibold text-white">Accept analytics</button>
      </div>
    </aside>
  )
}
