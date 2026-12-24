'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Plus, Clock, Upload } from 'lucide-react'
import { DataTable, TableColumn } from '@/components/admin/DataTable'
import { ConfirmModal } from '@/components/admin/Modal'
import { useToast } from '@/components/admin/Toast'
import { createTutorial, deleteTutorialRecord, getAdminTutorials } from '@/lib/api/tutorials'
import { ApiError } from '@/lib/api-client'
import type { TutorialItem } from '@/lib/tutorials-data'

type AdminTutorial = TutorialItem & { isPublished: boolean }

export default function TutorialsPage() {
  const router = useRouter()
  const { showToast } = useToast()
  const [tutorials, setTutorials] = useState<AdminTutorial[]>([])
  const [tutorialToDelete, setTutorialToDelete] = useState<AdminTutorial | null>(null)
  const [loading, setLoading] = useState(true)
  const [migrating, setMigrating] = useState(false)
  const [hasLegacyTutorials, setHasLegacyTutorials] = useState(false)

  useEffect(() => {
    setHasLegacyTutorials(Boolean(localStorage.getItem('logicemb_tutorials')))
    void loadTutorials()
  }, [])

  const loadTutorials = async () => {
    try {
      const token = localStorage.getItem('logicemb_token')
      if (!token) throw new Error('Admin session expired. Please sign in again.')
      setTutorials(await getAdminTutorials(token))
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Could not load tutorials', 'error')
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = (tutorial: AdminTutorial) => {
    router.push(`/admin/tutorials/${tutorial.id}/edit`)
  }

  const handleDelete = (tutorial: AdminTutorial) => {
    setTutorialToDelete(tutorial)
  }

  const confirmDelete = async () => {
    if (tutorialToDelete) {
      try {
        const token = localStorage.getItem('logicemb_token')
        if (!token) throw new Error('Admin session expired. Please sign in again.')
        await deleteTutorialRecord(tutorialToDelete.id, token)
        await loadTutorials()
        showToast('Tutorial deleted successfully', 'success')
        setTutorialToDelete(null)
      } catch (error) {
        showToast(error instanceof Error ? error.message : 'Could not delete tutorial', 'error')
      }
    }
  }

  const handleBulkDelete = async (tutorialsToDelete: AdminTutorial[]) => {
    try {
      const token = localStorage.getItem('logicemb_token')
      if (!token) throw new Error('Admin session expired. Please sign in again.')
      await Promise.all(tutorialsToDelete.map((tutorial) => deleteTutorialRecord(tutorial.id, token)))
      await loadTutorials()
      showToast(`${tutorialsToDelete.length} tutorials deleted successfully`, 'success')
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Could not delete tutorials', 'error')
    }
  }

  const migrateLegacyTutorials = async () => {
    const raw = localStorage.getItem('logicemb_tutorials')
    if (!raw) return
    try {
      const legacy = JSON.parse(raw) as TutorialItem[]
      const token = localStorage.getItem('logicemb_token')
      if (!token) throw new Error('Admin session expired. Please sign in again.')
      setMigrating(true)
      let imported = 0
      let alreadyPresent = 0
      for (const item of legacy) {
        try {
          await createTutorial({
            title: item.title,
            slug: item.slug,
            category: item.category,
            categoryColor: item.categoryColor,
            readTime: item.readTime,
            author: item.author,
            difficulty: item.difficulty,
            image: item.image,
            excerpt: item.excerpt,
            content: item.content?.trim() || `${item.excerpt}\n\nKey takeaways:\n${(item.keyTakeaways ?? []).map((takeaway) => `• ${takeaway}`).join('\n')}`,
            tags: item.tags ?? [],
            keyTakeaways: item.keyTakeaways ?? [],
            codeSnippet: item.codeSnippet,
            is_published: true,
          }, token)
          imported += 1
        } catch (error) {
          if (error instanceof ApiError && error.status === 409) alreadyPresent += 1
          else throw error
        }
      }
      localStorage.removeItem('logicemb_tutorials')
      setHasLegacyTutorials(false)
      await loadTutorials()
      showToast(`Imported ${imported} tutorials${alreadyPresent ? `; skipped ${alreadyPresent} existing` : ''}`, 'success')
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Tutorial migration failed', 'error')
    } finally {
      setMigrating(false)
    }
  }

  const columns: TableColumn<AdminTutorial>[] = [
    {
      key: 'title',
      label: 'Title',
      render: (tutorial) => (
        <div className="max-w-md">
          <p className="font-semibold text-gray-900 line-clamp-1">{tutorial.title}</p>
        </div>
      ),
    },
    {
      key: 'category',
      label: 'Category',
      render: (tutorial) => (
        <span className="inline-block px-2 py-1 text-xs rounded bg-blue-100 text-blue-800">
          {tutorial.category}
        </span>
      ),
    },
    {
      key: 'difficulty',
      label: 'Difficulty',
      render: (tutorial) => (
        <span
          className={`inline-block px-2 py-1 text-xs rounded ${
            tutorial.difficulty === 'Beginner'
              ? 'bg-green-100 text-green-800'
              : tutorial.difficulty === 'Intermediate'
              ? 'bg-yellow-100 text-yellow-800'
              : 'bg-red-100 text-red-800'
          }`}
        >
          {tutorial.difficulty}
        </span>
      ),
    },
    {
      key: 'readTime',
      label: 'Read Time',
      render: (tutorial) => (
        <span className="flex items-center gap-1 text-sm text-gray-600">
          <Clock size={14} />
          {tutorial.readTime}
        </span>
      ),
    },
    {
      key: 'author',
      label: 'Author',
    },
    {
      key: 'date',
      label: 'Date',
    },
    {
      key: 'isPublished',
      label: 'Status',
      render: (tutorial) => (
        <span className={`inline-block px-2 py-1 text-xs rounded ${tutorial.isPublished ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-700'}`}>
          {tutorial.isPublished ? 'Published' : 'Draft'}
        </span>
      ),
    },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#071A30]">All Tutorials</h1>
          <p className="text-sm text-gray-500 mt-1">Manage your tutorial content</p>
        </div>
        <div className="flex items-center gap-2">
          {hasLegacyTutorials && (
            <button
              type="button"
              onClick={migrateLegacyTutorials}
              disabled={migrating}
              className="flex items-center gap-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 disabled:opacity-60"
            >
              <Upload size={17} />
              {migrating ? 'Importing...' : 'Import browser tutorials'}
            </button>
          )}
          <Link
            href="/admin/tutorials/add"
            className="flex items-center gap-2 px-4 py-2 bg-[#E65100] text-white rounded-lg text-sm font-medium hover:bg-[#BF360C] transition-colors"
          >
            <Plus size={20} />
            Add Tutorial
          </Link>
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <p className="py-12 text-center text-sm text-gray-500">Loading tutorials...</p>
      ) : (
        <DataTable
          columns={columns}
          data={tutorials}
          keyExtractor={(tutorial) => tutorial.id}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onBulkDelete={handleBulkDelete}
          searchPlaceholder="Search tutorials..."
        />
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={!!tutorialToDelete}
        onClose={() => setTutorialToDelete(null)}
        onConfirm={confirmDelete}
        title="Delete Tutorial"
        message={`Are you sure you want to delete "${tutorialToDelete?.title}"? This action cannot be undone.`}
        confirmLabel="Delete"
        variant="danger"
      />
    </div>
  )
}
