'use client'

import { ChangeEvent, useState, KeyboardEvent } from 'react'
import { X, Plus, Eye, EyeOff } from 'lucide-react'
import Image from 'next/image'
import { BASE_URL, absoluteUploadUrl } from '@/lib/api-client'

interface FormInputProps {
  label: string
  value: string
  onChange: (value: string) => void
  type?: string
  placeholder?: string
  required?: boolean
  error?: string
}

export function FormInput({
  label,
  value,
  onChange,
  type = 'text',
  placeholder,
  required,
  error,
}: FormInputProps) {
  const [showPassword, setShowPassword] = useState(false)
  const isPassword = type === 'password'

  return (
    <div className="space-y-2">
      <label className="block text-sm font-normal text-gray-700">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>
      <div className={isPassword ? 'relative' : undefined}>
        <input
          type={isPassword && showPassword ? 'text' : type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          required={required}
          className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#E65100] ${
            isPassword ? 'pr-10' : ''
          } ${error ? 'border-red-500' : 'border-gray-300'}`}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
      </div>
      {error && <p className="text-sm text-red-500">{error}</p>}
    </div>
  )
}

interface FormTextareaProps {
  label: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
  required?: boolean
  rows?: number
  error?: string
}

export function FormTextarea({
  label,
  value,
  onChange,
  placeholder,
  required,
  rows = 4,
  error,
}: FormTextareaProps) {
  return (
    <div className="space-y-2">
      <label className="block text-sm font-normal text-gray-700">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        required={required}
        rows={rows}
        className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#E65100] resize-y ${
          error ? 'border-red-500' : 'border-gray-300'
        }`}
      />
      {error && <p className="text-sm text-red-500">{error}</p>}
    </div>
  )
}

interface FormSelectProps {
  label: string
  value: string
  onChange: (value: string) => void
  options: { value: string; label: string }[]
  required?: boolean
  error?: string
  onCreateOption?: (value: string) => Promise<void> | void
  createLabel?: string
}

export function FormSelect({
  label,
  value,
  onChange,
  options,
  required,
  error,
  onCreateOption,
  createLabel = 'Add new',
}: FormSelectProps) {
  const [creating, setCreating] = useState(false)
  const [newValue, setNewValue] = useState('')
  const [saving, setSaving] = useState(false)
  const [createError, setCreateError] = useState('')

  const handleConfirm = async () => {
    const trimmed = newValue.trim()
    if (!trimmed || !onCreateOption) return
    setCreateError('')
    setSaving(true)
    try {
      await onCreateOption(trimmed)
      setNewValue('')
      setCreating(false)
    } catch (cause) {
      setCreateError(cause instanceof Error ? cause.message : 'Could not add option')
    } finally {
      setSaving(false)
    }
  }

  const cancelCreate = () => {
    setCreating(false)
    setNewValue('')
    setCreateError('')
  }

  return (
    <div className="space-y-2">
      <label className="block text-sm font-normal text-gray-700">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required={required}
        className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#E65100] ${
          error ? 'border-red-500' : 'border-gray-300'
        }`}
      >
        <option value="">Select {label}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {onCreateOption &&
        (creating ? (
          <div className="space-y-2">
            <div className="flex gap-2">
              <input
                type="text"
                value={newValue}
                onChange={(e) => setNewValue(e.target.value)}
                placeholder={`New ${label.toLowerCase()}`}
                disabled={saving}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#E65100]"
              />
              <button
                type="button"
                onClick={() => void handleConfirm()}
                disabled={saving || !newValue.trim()}
                className="px-3 py-2 bg-[#E65100] text-white rounded-lg text-sm hover:bg-[#BF360C] transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {saving ? 'Adding…' : 'Add'}
              </button>
              <button
                type="button"
                onClick={cancelCreate}
                disabled={saving}
                className="px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-50 transition-colors disabled:opacity-60"
              >
                Cancel
              </button>
            </div>
            {createError && <p className="text-sm text-red-500">{createError}</p>}
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setCreating(true)}
            className="inline-flex items-center gap-1 text-sm font-normal text-[#E65100] hover:text-[#BF360C] transition-colors"
          >
            <Plus size={14} /> {createLabel}
          </button>
        ))}
      {error && <p className="text-sm text-red-500">{error}</p>}
    </div>
  )
}

interface TagInputProps {
  label: string
  tags: string[]
  onChange: (tags: string[]) => void
  placeholder?: string
  required?: boolean
}

export function TagInput({ label, tags, onChange, placeholder, required }: TagInputProps) {
  const [inputValue, setInputValue] = useState('')

  const handleAddTag = () => {
    const trimmed = inputValue.trim()
    if (trimmed && !tags.includes(trimmed)) {
      onChange([...tags, trimmed])
      setInputValue('')
    }
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      handleAddTag()
    }
  }

  const handleRemoveTag = (tagToRemove: string) => {
    onChange(tags.filter((tag) => tag !== tagToRemove))
  }

  return (
    <div className="space-y-2">
      <label className="block text-sm font-normal text-gray-700">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>
      <div className="flex gap-2">
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder || 'Type and press Enter'}
          className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#E65100]"
        />
        <button
          type="button"
          onClick={handleAddTag}
          className="px-4 py-2 bg-[#E65100] text-white rounded-lg hover:bg-[#BF360C] transition-colors"
        >
          <Plus size={20} />
        </button>
      </div>
      {tags.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {tags.map((tag, index) => (
            <span
              key={index}
              className="inline-flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-normal"
            >
              {tag}
              <button
                type="button"
                onClick={() => handleRemoveTag(tag)}
                className="hover:text-blue-900"
              >
                <X size={14} />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  )
}

interface ImagePreviewProps {
  label: string
  imageUrl: string
  onChange: (url: string) => void
  required?: boolean
}

export function ImagePreview({ label, imageUrl, onChange, required }: ImagePreviewProps) {
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState('')

  const handleUpload = async (file: File | undefined) => {
    if (!file) return
    setUploadError('')
    const token = localStorage.getItem('logicemb_token') ?? localStorage.getItem('admin_token') ?? ''
    if (!token) {
      setUploadError('Please sign in as an admin to upload images.')
      return
    }
    if (!BASE_URL) {
      setUploadError('Image uploads are not configured. Set NEXT_PUBLIC_API_URL and restart the web server.')
      return
    }
    const body = new FormData()
    body.append('file', file)
    setUploading(true)
    try {
      const response = await fetch(`${BASE_URL}/uploads/image`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body,
      })
      const result = await response.json().catch(() => null)
      if (!response.ok) {
        throw new Error(result?.detail || result?.error || result?.message || 'Upload failed')
      }
      const relativeUrl = result?.data?.url ?? result?.url
      if (!relativeUrl) throw new Error('The server did not return an image URL.')
      onChange(absoluteUploadUrl(relativeUrl))
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : 'Upload failed')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="space-y-2">
      <label className="block text-sm font-normal text-gray-700">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>
      <input
        type="url"
        value={imageUrl}
        onChange={(e) => onChange(e.target.value)}
        placeholder="https://example.com/image.jpg"
        required={required}
        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#E65100]"
      />
      <div>
        <label className="block text-xs font-normal text-gray-600 mb-1">Or upload from your device</label>
        <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" disabled={uploading}
          onChange={(event) => { void handleUpload(event.target.files?.[0]); event.target.value = '' }}
          className="block w-full text-sm text-gray-600 file:mr-3 file:rounded-lg file:border-0 file:bg-orange-50 file:px-3 file:py-2 file:font-normal file:text-[#E65100] hover:file:bg-orange-100 disabled:opacity-60" />
        {uploading && <p className="text-xs text-gray-500 mt-1">Uploading thumbnail…</p>}
        {uploadError && <p className="text-xs text-red-600 mt-1">{uploadError}</p>}
        <p className="text-xs text-gray-400 mt-1">JPG, PNG, WebP or GIF · up to 5 MB</p>
      </div>
      {imageUrl && (
        <div className="mt-2 relative w-full h-48 bg-gray-100 rounded-lg overflow-hidden border border-gray-200">
          <Image
            src={imageUrl}
            alt="Preview"
            fill
            className="object-cover"
            unoptimized
            onError={(e) => {
              const target = e.target as HTMLImageElement
              target.src = '/placeholder-image.png'
            }}
          />
        </div>
      )}
    </div>
  )
}

interface FormSectionProps {
  title: string
  children: React.ReactNode
}

export function FormSection({ title, children }: FormSectionProps) {
  return (
    <div className="space-y-4">
      <h3 className="text-lg font-bold text-[#071A30] border-b border-gray-200 pb-2">
        {title}
      </h3>
      {children}
    </div>
  )
}
