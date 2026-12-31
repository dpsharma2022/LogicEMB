'use client'

import { useEffect, useState } from 'react'
import { FormInput, FormTextarea, TagInput, FormSection } from '@/components/admin/FormComponents'
import { useToast } from '@/components/admin/Toast'
import { getSiteSettings, saveSiteSettings, type SiteSettings } from '@/lib/admin/data-manager'
import { apiRequest } from '@/lib/api-client'

export default function SettingsPage() {
  const { showToast } = useToast()
  const [settings, setSettings] = useState<SiteSettings>({
    title: '',
    description: '',
    tagline: '',
    metaDescription: '',
    metaKeywords: [],
  })
  const [exploreText, setExploreText] = useState('')
  const [exploreLoading, setExploreLoading] = useState(true)

  useEffect(() => {
    const currentSettings = getSiteSettings()
    setSettings(currentSettings)
    const token = localStorage.getItem('logicemb_token') ?? ''
    apiRequest<{ items: Array<{ label: string; href: string }> }>('/explore', { token })
      .then(({ items }) => setExploreText(items.map((item) => `${item.label} | ${item.href}`).join('\n')))
      .catch(() => showToast('Could not load Explore links from the API', 'error'))
      .finally(() => setExploreLoading(false))
  }, [showToast])

  const saveExplore = async () => {
    const token = localStorage.getItem('logicemb_token') ?? ''
    const items = exploreText.split('\n').map((line) => line.trim()).filter(Boolean).map((line) => {
      const separator = line.lastIndexOf(' | ')
      return separator < 0 ? { label: line, href: `/tutorials?q=${encodeURIComponent(line)}` } : { label: line.slice(0, separator).trim(), href: line.slice(separator + 3).trim() }
    })
    try {
      await apiRequest('/explore', { method: 'PUT', token, body: JSON.stringify({ items }) })
      showToast('Explore links saved', 'success')
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Could not save Explore links', 'error')
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    saveSiteSettings(settings)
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
        <p className="mb-3 text-sm text-gray-600">One link per line: <code>Label | /path-or-https-url</code>. These items appear in the scrolling Explore bar below the main navigation.</p>
        <textarea
          value={exploreText}
          onChange={(event) => setExploreText(event.target.value)}
          disabled={exploreLoading}
          rows={7}
          placeholder="STM32 · GPIO to DMA | /tutorials?q=STM32"
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[#E65100] focus:outline-none focus:ring-2 focus:ring-orange-100 disabled:bg-gray-50"
        />
        <button type="button" onClick={() => void saveExplore()} disabled={exploreLoading} className="mt-3 rounded-lg border border-[#E65100] px-4 py-2 text-sm font-medium text-[#E65100] hover:bg-orange-50 disabled:opacity-50">Save Explore Links</button>
      </FormSection>

      <FormSection title="Admin Profile">
        <div className="p-4 bg-gray-50 rounded-lg">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-16 h-16 bg-[#E65100] rounded-full flex items-center justify-center text-white font-bold text-2xl">
              A
            </div>
            <div>
              <p className="font-normal text-gray-900">Admin User</p>
              <p className="text-sm text-gray-500">admin@logicemb.com</p>
            </div>
          </div>
          <p className="text-sm text-gray-600">Profile management coming soon.</p>
        </div>
      </FormSection>

      {/* Actions */}
      <div className="flex items-center justify-between pt-6 border-t">
        <button
          type="button"
          onClick={handleReset}
          className="px-6 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
        >
          Reset to Defaults
        </button>
        <button
          type="submit"
          className="px-6 py-2 bg-[#E65100] text-white rounded-lg hover:bg-[#BF360C] transition-colors font-normal"
        >
          Save Settings
        </button>
      </div>
    </form>
  )
}
