'use client'

import { useCallback, useEffect, useState } from 'react'
import { Eye, EyeOff, Pencil, Plus } from 'lucide-react'
import { FormInput, FormTextarea } from '@/components/admin/FormComponents'
import { useToast } from '@/components/admin/Toast'
import { createCategory, getAdminCategories, updateCategory, type CategoryResponse } from '@/lib/api/categories'

const emptyForm = { name: '', slug: '', description: '' }

export default function AdminTopicsPage() {
  const { showToast } = useToast()
  const [topics, setTopics] = useState<CategoryResponse[]>([])
  const [form, setForm] = useState(emptyForm)
  const [editing, setEditing] = useState<CategoryResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [toggling, setToggling] = useState<number | null>(null)

  const load = useCallback(async () => {
    const token = localStorage.getItem('logicemb_token') ?? ''
    try { setTopics(await getAdminCategories(token)) }
    catch (error) { showToast(error instanceof Error ? error.message : 'Could not load topics', 'error') }
    finally { setLoading(false) }
  }, [showToast])

  useEffect(() => { void load() }, [load])

  const beginEdit = (topic: CategoryResponse) => {
    setEditing(topic)
    setForm({ name: topic.name, slug: topic.slug, description: topic.description ?? '' })
  }

  const reset = () => { setEditing(null); setForm(emptyForm) }

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    setSaving(true)
    const token = localStorage.getItem('logicemb_token') ?? ''
    try {
      if (editing) await updateCategory(editing.id, form, token)
      else await createCategory(form, token)
      showToast(editing ? 'Topic updated' : 'Topic added', 'success')
      reset()
      await load()
    } catch (error) { showToast(error instanceof Error ? error.message : 'Could not save topic', 'error') }
    finally { setSaving(false) }
  }

  const toggleActive = async (topic: CategoryResponse) => {
    const token = localStorage.getItem('logicemb_token') ?? ''
    setToggling(topic.id)
    try {
      await updateCategory(topic.id, { is_active: !topic.is_active }, token)
      showToast(topic.is_active ? 'Topic hidden from the website' : 'Topic is visible on the website', 'success')
      await load()
    } catch (error) { showToast(error instanceof Error ? error.message : 'Could not update topic', 'error') }
    finally { setToggling(null) }
  }

  return <div className="grid max-w-6xl gap-8 xl:grid-cols-[minmax(0,1fr)_380px]">
    <section className="space-y-4"><div><h1 className="text-2xl font-bold text-[#071A30]">Topics</h1><p className="mt-1 text-sm text-gray-500">Active topics appear in the site navigation and open their matching learning page.</p></div>
      {loading ? <p className="rounded-xl border bg-white p-8 text-center text-sm text-gray-500">Loading topics…</p> : topics.length === 0 ? <p className="rounded-xl border border-dashed bg-white p-8 text-center text-sm text-gray-500">No topics have been added yet.</p> : <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white"><table className="w-full min-w-[560px] text-left text-sm"><thead className="bg-gray-50 text-xs uppercase text-gray-500"><tr><th className="px-4 py-3">Topic</th><th className="px-4 py-3">URL</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Actions</th></tr></thead><tbody className="divide-y divide-gray-100">{topics.map((topic) => <tr key={topic.id}><td className="px-4 py-3"><p className="font-semibold text-gray-900">{topic.name}</p><p className="max-w-xs truncate text-xs text-gray-500">{topic.description}</p></td><td className="px-4 py-3 font-mono text-xs text-gray-600">/{topic.slug}</td><td className="px-4 py-3"><span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${topic.is_active ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}><span className={`h-1.5 w-1.5 rounded-full ${topic.is_active ? 'bg-emerald-500' : 'bg-amber-500'}`} />{topic.is_active ? 'Visible' : 'Hidden'}</span></td><td className="px-4 py-3"><div className="flex gap-2"><button onClick={() => beginEdit(topic)} aria-label={`Edit ${topic.name}`} className="rounded-lg border p-2 text-gray-600 hover:text-[#E65100]"><Pencil size={15} /></button><button onClick={() => void toggleActive(topic)} aria-label={`${topic.is_active ? 'Hide' : 'Show'} ${topic.name}`} aria-pressed={topic.is_active} title={topic.is_active ? 'Currently visible — click to hide' : 'Currently hidden — click to show'} className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors duration-300 ease-out focus:outline-none focus:ring-2 focus:ring-offset-1 ${topic.is_active ? 'bg-emerald-500 focus:ring-emerald-300' : 'bg-slate-300 focus:ring-slate-300'} ${toggling === topic.id ? 'opacity-60' : ''}`}><span className={`inline-flex h-5 w-5 items-center justify-center rounded-full bg-white shadow-sm transition-transform duration-300 ease-out ${topic.is_active ? 'translate-x-6' : 'translate-x-1'}`}>{topic.is_active ? <Eye size={12} className="text-emerald-600" /> : <EyeOff size={12} className="text-slate-500" />}</span></button></div></td></tr>)}</tbody></table></div>}
    </section>
    <form onSubmit={(event) => void submit(event)} className="h-fit space-y-4 rounded-xl border border-gray-200 bg-white p-5"><h2 className="text-lg font-bold text-[#071A30]">{editing ? 'Edit topic' : 'Add topic'}</h2><FormInput label="Topic name" value={form.name} onChange={(name) => setForm((current) => ({ ...current, name }))} placeholder="Blender" required /><FormInput label="URL slug" value={form.slug} onChange={(slug) => setForm((current) => ({ ...current, slug: slug.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') }))} placeholder="blender" required /><FormTextarea label="Description" value={form.description} onChange={(description) => setForm((current) => ({ ...current, description }))} placeholder="Short description shown on this topic page" rows={4} /><p className="text-xs text-gray-500">Tutorials use this topic name as their category. Courses can be assigned to the topic from the course editor.</p><div className="flex gap-2"><button disabled={saving} className="inline-flex items-center gap-2 rounded-lg bg-[#E65100] px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"><Plus size={16} />{saving ? 'Saving…' : editing ? 'Save changes' : 'Add topic'}</button>{editing && <button type="button" onClick={reset} className="rounded-lg border px-4 py-2 text-sm text-gray-700">Cancel</button>}</div></form>
  </div>
}
