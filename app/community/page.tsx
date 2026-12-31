'use client'

import Link from 'next/link'
import { useCallback, useEffect, useState } from 'react'
import { ArrowRight, MessageSquare, Send, Users } from 'lucide-react'
import { apiRequest } from '@/lib/api-client'

interface Reply { id: number; content: string; author: string; created_at: string }
interface Discussion { id: number; category: string; title: string; content: string; author: string; created_at: string; replies: Reply[] }

const categories = ['Electronics', 'Embedded Systems', 'PCB Design', 'Python', 'Projects', 'Career']

export default function CommunityPage() {
  const [discussions, setDiscussions] = useState<Discussion[]>([])
  const [loading, setLoading] = useState(true)
  const [category, setCategory] = useState('All topics')
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [postCategory, setPostCategory] = useState(categories[0])
  const [replyText, setReplyText] = useState<Record<number, string>>({})
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const suffix = category === 'All topics' ? '' : `?category=${encodeURIComponent(category)}`
      setDiscussions(await apiRequest<Discussion[]>(`/community/discussions${suffix}`, { cache: 'no-store' }))
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Community discussions could not be loaded.')
    } finally { setLoading(false) }
  }, [category])

  useEffect(() => { void load() }, [load])

  const submitPost = async (event: React.FormEvent) => {
    event.preventDefault()
    const token = localStorage.getItem('logicemb_token')
    if (!token) { window.location.href = '/login?callbackUrl=%2Fcommunity'; return }
    setBusy(true)
    try {
      const result = await apiRequest<{ message: string }>('/community/discussions', { method: 'POST', token, body: JSON.stringify({ category: postCategory, title, content }) })
      setNotice(result.message)
      setTitle(''); setContent('')
      await load()
    } catch (error) { setNotice(error instanceof Error ? error.message : 'Could not submit discussion.') }
    finally { setBusy(false) }
  }

  const submitReply = async (postId: number) => {
    const token = localStorage.getItem('logicemb_token')
    if (!token) { window.location.href = '/login?callbackUrl=%2Fcommunity'; return }
    const reply = replyText[postId]?.trim()
    if (!reply) return
    setBusy(true)
    try {
      const result = await apiRequest<{ message: string }>(`/community/discussions/${postId}/replies`, { method: 'POST', token, body: JSON.stringify({ content: reply }) })
      setNotice(result.message); setReplyText((current) => ({ ...current, [postId]: '' }))
    } catch (error) { setNotice(error instanceof Error ? error.message : 'Could not submit reply.') }
    finally { setBusy(false) }
  }

  return <div className="min-h-screen bg-[#F5F7FA]">
    <section className="bg-gradient-to-br from-[#071A30] to-[#0d2a4a] px-4 py-16 text-center">
      <div className="mx-auto max-w-4xl"><span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-4 py-1.5 text-xs text-orange-300"><Users size={14} /> LogicEMB Community</span><h1 className="mb-4 mt-5 text-4xl font-bold text-white md:text-5xl">Build together, grow together</h1><p className="mx-auto max-w-2xl text-gray-300">Ask engineering questions, share what you are building, and learn from other LogicEMB members.</p><a href="#discussions" className="mt-8 inline-flex items-center gap-2 rounded-xl bg-[#E65100] px-5 py-3 font-semibold text-white">Browse discussions <ArrowRight size={16} /></a></div>
    </section>
    <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 lg:grid-cols-[minmax(0,1fr)_320px]">
      <section id="discussions" className="min-w-0">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><h2 className="text-2xl font-bold text-[#071A30]">Discussions</h2><select value={category} onChange={(event) => setCategory(event.target.value)} className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm"><option>All topics</option>{categories.map((item) => <option key={item}>{item}</option>)}</select></div>
        {notice && <p role="status" className="mb-4 rounded-lg border border-orange-200 bg-orange-50 p-3 text-sm text-orange-900">{notice}</p>}
        <div className="space-y-4">{loading ? <p className="rounded-xl bg-white p-8 text-center text-gray-500">Loading discussions…</p> : discussions.length === 0 ? <div className="rounded-xl border border-gray-200 bg-white p-8 text-center"><MessageSquare className="mx-auto mb-3 text-orange-500" /><p className="font-semibold text-[#071A30]">No discussions here yet</p><p className="mt-1 text-sm text-gray-500">Start a useful conversation for the community.</p></div> : discussions.map((discussion) => <article key={discussion.id} className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"><div className="mb-3 flex flex-wrap items-center gap-2"><span className="rounded-full bg-orange-50 px-2.5 py-1 text-xs font-semibold text-orange-700">{discussion.category}</span><span className="text-xs text-gray-500">{discussion.author} · {new Date(discussion.created_at).toLocaleDateString()}</span></div><h3 className="text-lg font-bold text-[#071A30]">{discussion.title}</h3><p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-gray-700">{discussion.content}</p><div className="mt-4 space-y-3 border-t border-gray-100 pt-4">{discussion.replies.map((reply) => <div key={reply.id} className="rounded-lg bg-gray-50 p-3"><p className="whitespace-pre-wrap text-sm text-gray-700">{reply.content}</p><p className="mt-1 text-xs text-gray-500">{reply.author} · {new Date(reply.created_at).toLocaleDateString()}</p></div>)}</div><div className="mt-4 flex gap-2"><input value={replyText[discussion.id] ?? ''} onChange={(event) => setReplyText((current) => ({ ...current, [discussion.id]: event.target.value }))} maxLength={5000} placeholder="Write a helpful reply…" className="min-w-0 flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm" /><button disabled={busy || !(replyText[discussion.id] ?? '').trim()} onClick={() => void submitReply(discussion.id)} className="inline-flex items-center gap-2 rounded-lg bg-[#071A30] px-3 py-2 text-sm font-semibold text-white disabled:opacity-50"><Send size={14} /> Reply</button></div></article>)}</div>
      </section>
      <aside className="space-y-5"><form onSubmit={(event) => void submitPost(event)} className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"><h2 className="text-lg font-bold text-[#071A30]">Start a discussion</h2><p className="mb-4 mt-1 text-xs text-gray-500">New discussions and replies are reviewed by moderators before they appear.</p><label className="mb-1 block text-xs font-semibold text-gray-700">Topic</label><select value={postCategory} onChange={(event) => setPostCategory(event.target.value)} className="mb-3 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm">{categories.map((item) => <option key={item}>{item}</option>)}</select><label className="mb-1 block text-xs font-semibold text-gray-700">Title</label><input required minLength={5} maxLength={180} value={title} onChange={(event) => setTitle(event.target.value)} className="mb-3 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" placeholder="What do you want to discuss?" /><label className="mb-1 block text-xs font-semibold text-gray-700">Details</label><textarea required minLength={10} maxLength={10000} rows={5} value={content} onChange={(event) => setContent(event.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" placeholder="Add context so other members can help…" /><button disabled={busy} className="mt-3 w-full rounded-lg bg-[#E65100] px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50">Submit for review</button><p className="mt-3 text-center text-xs text-gray-500">Please <Link href="/terms" className="underline">follow community guidelines</Link>.</p></form><div className="rounded-xl bg-[#071A30] p-5 text-white"><h3 className="font-bold">Community guidelines</h3><ul className="mt-3 space-y-2 text-sm text-gray-300"><li>• Be respectful and specific.</li><li>• Share useful context and what you tried.</li><li>• No spam, abuse, or unsolicited promotion.</li></ul></div></aside>
    </div>
  </div>
}
