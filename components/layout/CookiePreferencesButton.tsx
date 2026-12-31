'use client'

export default function CookiePreferencesButton() {
  return <button type="button" onClick={() => window.dispatchEvent(new Event('logicemb:cookie-preferences'))} className="hover:text-[#E65100] transition-colors">Cookie settings</button>
}
