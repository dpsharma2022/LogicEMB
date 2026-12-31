'use client'

import { useCallback, useEffect, useState } from 'react'
import { apiRequest } from '@/lib/api-client'

interface Reply { id: number; content: string; author: string; is_approved: boolean }
interface Post { id: number; category: string; title: string; content: string; author: string; is_approved: boolean; replies: Reply[] }
interface Queue { posts: Post[]; pending_reply_ids: number[] }

export default function AdminCommunityPage() {
  const [queue, setQueue] = useState<Queue>({ posts: [], pending_reply_ids: [] })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const token = typeof window === 'undefined' ? '' : localStorage.getItem('logicemb_token') ?? ''
  const load = useCallback(async () => {
    try { setQueue(await apiRequest<Queue>('/community/admin/moderation', { token })); setError('') }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Could not load moderation queue') }
    finally { setLoading(false) }
  }, [token])
  useEffect(() => { void load() }, [load])

  const action = async (path: string, method: 'PATCH' | 'DELETE') => {
    try { await apiRequest(path, { method, token }); setError(''); await load() }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Action failed') }
  }
  const pendingPosts = queue.posts.filter((post) => !post.is_approved)

  return <section className="space-y-5"><div><h1 className="text-2xl font-bold text-[#071A30]">Community moderation</h1><p className="mt-1 text-sm text-gray-500">Review member discussions and replies before they become public.</p></div>{error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}{loading && <p className="rounded-xl border bg-white p-8 text-center text-sm text-gray-500">Loading moderation queue…</p>}{!loading && !error && pendingPosts.length === 0 && queue.pending_reply_ids.length === 0 && <p className="rounded-xl border bg-white p-8 text-center text-sm text-gray-500">The moderation queue is clear.</p>}
    {queue.posts.map((post) => <article key={post.id} className="rounded-xl border bg-white p-5"><div className="flex flex-wrap items-start justify-between gap-4"><div><span className="text-xs font-semibold text-orange-700">{post.category} · {post.author} · {post.is_approved ? 'Published' : 'Pending review'}</span><h2 className="mt-1 text-lg font-bold">{post.title}</h2><p className="mt-2 whitespace-pre-wrap text-sm text-gray-700">{post.content}</p></div><div className="flex gap-2">{!post.is_approved && <button onClick={() => void action(`/community/admin/discussions/${post.id}/approve`, 'PATCH')} className="rounded-lg bg-green-600 px-3 py-2 text-sm font-semibold text-white">Approve</button>}<button onClick={() => void action(`/community/admin/discussions/${post.id}`, 'DELETE')} className="rounded-lg border border-red-200 px-3 py-2 text-sm text-red-700">Remove</button></div></div></article>)}
    {queue.posts.flatMap((post) => post.replies.filter((reply) => !reply.is_approved).map((reply) => <article key={`reply-${reply.id}`} className="rounded-xl border bg-white p-5"><p className="text-xs text-gray-500">Reply on: {post.title} · {reply.author}</p><p className="mt-2 whitespace-pre-wrap text-sm text-gray-800">{reply.content}</p><div className="mt-3 flex gap-2"><button onClick={() => void action(`/community/admin/replies/${reply.id}/approve`, 'PATCH')} className="rounded-lg bg-green-600 px-3 py-2 text-sm font-semibold text-white">Approve</button><button onClick={() => void action(`/community/admin/replies/${reply.id}`, 'DELETE')} className="rounded-lg border border-red-200 px-3 py-2 text-sm text-red-700">Remove</button></div></article>))}
  </section>
}
