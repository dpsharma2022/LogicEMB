'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Plus } from 'lucide-react'
import { DataTable, TableColumn } from '@/components/admin/DataTable'
import { ConfirmModal } from '@/components/admin/Modal'
import { useToast } from '@/components/admin/Toast'
import {
  adminGetCourses,
  adminDeleteCourse,
} from '@/lib/api/admin-courses'
import type { CourseResponse } from '@/lib/api/courses'
import { getCategories, type CategoryResponse } from '@/lib/api/categories'

export default function CoursesPage() {
  const router = useRouter()
  const { showToast } = useToast()
  const [courses, setCourses] = useState<CourseResponse[]>([])
  const [categories, setCategories] = useState<CategoryResponse[]>([])
  const [courseToDelete, setCourseToDelete] = useState<CourseResponse | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadCourses()
  }, [])

  const loadCourses = async () => {
    try {
      const [data, categoryData] = await Promise.all([adminGetCourses(), getCategories().catch(() => [])])
      setCourses(data)
      setCategories(categoryData)
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Failed to load courses', 'error')
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = (course: CourseResponse) => {
    router.push(`/admin/courses/${course.id}/edit`)
  }

  const handleDelete = (course: CourseResponse) => {
    setCourseToDelete(course)
  }

  const confirmDelete = async () => {
    if (courseToDelete) {
      try {
        await adminDeleteCourse(courseToDelete.id)
        await loadCourses()
        showToast('Course deleted successfully', 'success')
      } catch {
        showToast('Failed to delete course', 'error')
      }
      setCourseToDelete(null)
    }
  }

  const handleBulkDelete = async (coursesToDelete: CourseResponse[]) => {
    try {
      await Promise.all(coursesToDelete.map((course) => adminDeleteCourse(course.id)))
      await loadCourses()
      showToast(`${coursesToDelete.length} courses deleted successfully`, 'success')
    } catch {
      showToast('Failed to delete some courses', 'error')
    }
  }

  const columns: TableColumn<CourseResponse>[] = [
    {
      key: 'title',
      label: 'Title',
      render: (course) => (
        <div className="max-w-md">
          <p className="font-normal text-gray-900 line-clamp-1">{course.title}</p>
        </div>
      ),
    },
    {
      key: 'category_id',
      label: 'Category',
      render: (course) => (
        <span className="inline-block px-2 py-1 text-xs rounded bg-blue-100 text-blue-800">
          {categories.find((category) => category.id === course.category_id)?.name ?? 'Uncategorized'}
        </span>
      ),
    },
    {
      key: 'is_published',
      label: 'Status',
      render: (course) => (
        <span
          className={`inline-block px-2 py-1 text-xs rounded ${
            course.is_published
              ? 'bg-green-100 text-green-800'
              : 'bg-gray-100 text-gray-600'
          }`}
        >
          {course.is_published ? 'Published' : 'Draft'}
        </span>
      ),
    },
    {
      key: 'price',
      label: 'Price',
      render: (course) => (
        <span>{course.price === 0 ? 'Free' : `₹${course.price.toLocaleString('en-IN')}`}</span>
      ),
    },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#071A30]">All Courses</h1>
          <p className="text-sm text-gray-500 mt-1">Manage your course content</p>
        </div>
        <Link
          href="/admin/courses/add"
          className="flex items-center gap-2 px-4 py-2 bg-[#E65100] text-white rounded-lg text-sm font-normal hover:bg-[#BF360C] transition-colors"
        >
          <Plus size={20} />
          Add Course
        </Link>
      </div>

      {/* Table */}
      {loading ? <p className="rounded-xl border border-gray-200 bg-white py-12 text-center text-sm text-gray-500">Loading courses…</p> : <DataTable
        columns={columns}
        data={courses}
        keyExtractor={(course) => String(course.id)}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onBulkDelete={handleBulkDelete}
        searchPlaceholder="Search courses..."
      />}

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={!!courseToDelete}
        onClose={() => setCourseToDelete(null)}
        onConfirm={confirmDelete}
        title="Delete Course"
        message={`Are you sure you want to delete "${courseToDelete?.title}"? This action cannot be undone.`}
        confirmLabel="Delete"
        variant="danger"
      />
    </div>
  )
}
