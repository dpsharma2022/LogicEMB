'use client'

import { useEffect, useState } from 'react'
import { ArrowUpRight, Link2, Loader2, Plus, Trash2 } from 'lucide-react'
import { FormInput, FormTextarea, TagInput, FormSection } from '@/components/admin/FormComponents'
import { useToast } from '@/components/admin/Toast'
import { useAuth } from '@/lib/contexts/auth-context'
import { getSiteSettings, saveSiteSettings, type SiteSettings } from '@/lib/admin/data-manager'
import { apiRequest } from '@/lib/api-client'

interface ExploreLink {
  label: string
  href: string
}

const adminRoleLabels: Record<string, string> = {
  super_admin: 'Super Admin',
  admin: 'Admin',
}

function initialsFrom(name?: string) {
  return (name || 'Admin').trim().split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase()
}

export default function SettingsPage() {
  const { showToast } = useToast()
  const { user } = useAuth()
  const [settings, setSettings] = useState<SiteSettings>({
    title: '',
    description: '',
    tagline: '',
    metaDescription: '',
    metaKeywords: [],
  })
  const [exploreLinks, setExploreLinks] = useState<ExploreLink[]>([])
  const [exploreLoading, setExploreLoading] = useState(true)
  const [exploreSaving, setExploreSaving] = useState(false)
  const [savingSettings, setSavingSettings] = useState(false)

  useEffect(() => {
    setSettings(getSiteSettings())
    const token = localStorage.getItem('logicemb_token') ?? ''
    apiRequest<{ items: ExploreLink[] }>('/explore', { token })
      .then(({ items }) => setExploreLinks(Array.isArray(items) ? items : []))
      .catch(() => showToast('Could not load Explore links from the API', 'error'))
      .finally(() => setExploreLoading(false))
  }, [showToast])

  const updateLink = (index: number, patch: Partial<ExploreLink>) => {
    setExploreLinks((current) => current.map((link, i) => (i === index ? { ...link, ...patch } : link)))
  }

  const addLink = () => setExploreLinks((current) => [...current, { label: '', href: '' }])

  const removeLink = (index: number) => setExploreLinks((current) => current.filter((_, i) => i !== index))

  const saveExplore = async () => {
    const token = localStorage.getItem('logicemb_token') ?? ''
    const items = exploreLinks
      .map((link) => ({ label: link.label.trim(), href: link.href.trim() }))
      .filter((link) => link.label)
    setExploreSaving(true)
    try {
      await apiRequest('/explore', { method: 'PUT', token, body: JSON.stringify({ items }) })
      showToast('Explore links saved', 'success')
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Could not save Explore links', 'error')
    } finally {
      setExploreSaving(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSavingSettings(true)
    saveSiteSettings(settings)
    await new Promise((resolve) => setTimeout(resolve, 350))
    setSavingSettings(false)
    showToast('Settings saved successfully', 'success')
  }

  const handleReset = () => {
    const defaultSettings: SiteSettings = {
      title: 'LogicEMB',
      description: 'Master Embedded Systems, PCB Design & Hardware Engineering',
      tagline: 'From schematics to silicon, learn hardware engineering the right way',
      metaDescription: 'Learn embedded systems, PCB design, and hardware engineering with hands-on tutorials, courses, and projects.',
      metaKeywords: ['embedded systems', 'PCB design', 'hardware engineering', 'IoT', 'microcontrollers'],
    }
    setSettings(defaultSettings)
    saveSiteSettings(defaultSettings)
    showToast('Settings reset to defaults', 'success')
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-4xl mx-auto space-y-8">
      <FormSection title="Site Settings">
        <FormInput
          label="Site Title"
          value={settings.title}
          onChange={(title) => setSettings({ ...settings, title })}
          placeholder="LogicEMB"
          required
        />
        <FormTextarea
          label="Site Description"
          value={settings.description}
          onChange={(description) => setSettings({ ...settings, description })}
          placeholder="Master Embedded Systems, PCB Design & Hardware Engineering"
          required
          rows={2}
        />
        <FormInput
          label="Tagline"
          value={settings.tagline}
          onChange={(tagline) => setSettings({ ...settings, tagline })}
          placeholder="From schematics to silicon..."
        />
      </FormSection>

      <FormSection title="SEO Settings">
        <FormTextarea
          label="Meta Description"
          value={settings.metaDescription}
          onChange={(metaDescription) => setSettings({ ...settings, metaDescription })}
          placeholder="Description for search engines..."
          rows={3}
        />
        <TagInput
          label="Meta Keywords"
          tags={settings.metaKeywords}
          onChange={(metaKeywords) => setSettings({ ...settings, metaKeywords })}
          placeholder="Add keyword and press Enter"
        />
      </FormSection>

      <FormSection title="Navbar Explore Links">
        <div className="rounded-2xl border border-orange-100 bg-orange-50/60 p-4">
          <p className="text-sm text-slate-700">
            These are the quick links that scroll across the bar under the main menu. Add a <strong>name</strong> for each link
            and choose the <strong>page it should open</strong>.
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Tip: type a normal web address (like <code className="rounded bg-white px-1">https://...</code>) or a site page that
            starts with a slash (like <code className="rounded bg-white px-1">/tutorials</code>).
          </p>
        </div>

        {exploreLoading ? (
          <div className="space-y-3">
            {[1, 2].map((i) => <div key={i} className="h-24 animate-pulse rounded-2xl bg-slate-100" />)}
          </div>
        ) : (
          <div className="space-y-3">
            {exploreLinks.map((link, index) => (
              <div key={index} className="animate-fade-up rounded-2xl border border-slate-200 bg-white p-4">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-slate-600">Link name</label>
                    <input
                      value={link.label}
                      onChange={(event) => updateLink(index, { label: event.target.value })}
                      placeholder="e.g. STM32 tutorials"
                      className="w-full rounded-2xl border border-gray-300 px-3 py-2 text-sm focus:border-[#E65100] focus:outline-none focus:ring-2 focus:ring-orange-100"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-slate-600">Page it opens</label>
                    <input
                      value={link.href}
                      onChange={(event) => updateLink(index, { href: event.target.value })}
                      placeholder="e.g. /tutorials?q=STM32"
                      className="w-full rounded-2xl border border-gray-300 px-3 py-2 font-mono text-xs focus:border-[#E65100] focus:outline-none focus:ring-2 focus:ring-orange-100"
                    />
                  </div>
                </div>
                <div className="mt-3 flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#071A30] px-3 py-1 text-xs font-medium text-white">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#E65100]" />
                    {link.label.trim() || 'Link preview'}
                    <ArrowUpRight size={12} className="text-orange-300" />
                  </span>
                  <button
                    type="button"
                    onClick={() => removeLink(index)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-500 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 size={13} /> Remove
                  </button>
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={addLink}
              className="inline-flex items-center gap-2 rounded-full border border-dashed border-[#E65100]/50 px-4 py-2 text-sm font-medium text-[#E65100] transition-colors hover:bg-orange-50"
            >
              <Plus size={16} /> Add another link
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={() => void saveExplore()}
          disabled={exploreLoading || exploreSaving}
          className="mt-1 inline-flex items-center gap-2 rounded-full border border-[#E65100] px-5 py-2 text-sm font-medium text-[#E65100] transition-colors hover:bg-orange-50 disabled:opacity-60"
        >
          {exploreSaving ? <Loader2 size={16} className="animate-spin" /> : <Link2 size={16} />}
          {exploreSaving ? 'Saving…' : 'Save Explore Links'}
        </button>
      </FormSection>

      <FormSection title="Admin Profile">
        <div className="rounded-2xl border border-slate-200 bg-gradient-to-br from-[#FFF7F0] to-white p-5">
          <div className="flex items-center gap-4">
            {user?.avatar_url ? (
              <img src={user.avatar_url} alt={user.full_name || 'Admin'} className="h-16 w-16 rounded-full object-cover ring-4 ring-white shadow-md" />
            ) : (
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-[#F4511E] to-[#BF360C] text-xl font-bold text-white ring-4 ring-white shadow-md">
                {initialsFrom(user?.full_name)}
              </div>
            )}
            <div className="min-w-0">
              <p className="truncate text-base font-semibold text-[#0B2239]">{user?.full_name || 'Not signed in'}</p>
              <p className="truncate text-sm text-slate-500">{user?.email || '—'}</p>
              <span className="mt-1.5 inline-flex items-center gap-1.5 rounded-full bg-orange-50 px-2.5 py-0.5 text-xs font-medium text-[#C84A12]">
                {adminRoleLabels[user?.role ?? ''] ?? 'Admin'}
              </span>
            </div>
          </div>
          <p className="mt-4 text-sm text-slate-600">
            You are signed in with this account. To change your name or photo, update your profile from the main site.
          </p>
        </div>
      </FormSection>

      {/* Actions */}
      <div className="flex items-center justify-between pt-6 border-t">
        <button
          type="button"
          onClick={handleReset}
          className="px-6 py-2 text-red-600 hover:bg-red-50 transition-colors"
        >
          Reset to Defaults
        </button>
        <button
          type="submit"
          disabled={savingSettings}
          className="inline-flex items-center gap-2 bg-[#E65100] text-white px-6 py-2 hover:bg-[#BF360C] transition-colors font-normal disabled:opacity-60"
        >
          {savingSettings ? <Loader2 size={16} className="animate-spin" /> : null}
          {savingSettings ? 'Saving…' : 'Save Settings'}
        </button>
      </div>
    </form>
  )
}
