import { describe, expect, it } from 'vitest'
import {
  ADMIN_FEATURES,
  defaultPermissions,
  hasAction,
  isFeatureVisible,
  summarizePermissions,
  type AdminPermissions,
} from '@/lib/admin/permissions'

describe('admin permission helpers', () => {
  it('treats null/undefined permissions as full access', () => {
    expect(hasAction(null, 'courses', 'edit')).toBe(true)
    expect(hasAction(undefined, 'courses', 'delete')).toBe(true)
    expect(isFeatureVisible(null, 'courses')).toBe(true)
    expect(isFeatureVisible(undefined, 'courses')).toBe(true)
    expect(summarizePermissions(null)).toBe('Full access')
  })

  it('hides a feature only when an explicit entry has all three actions disabled', () => {
    const allOff: AdminPermissions = { tutorials: { read: false, edit: false, delete: false } }
    expect(isFeatureVisible(allOff, 'tutorials')).toBe(false)
    expect(isFeatureVisible({ tutorials: { read: true, edit: false, delete: false } }, 'tutorials')).toBe(true)
    expect(isFeatureVisible({ tutorials: { read: false, edit: false, delete: true } }, 'tutorials')).toBe(true)
  })

  it('returns false for an explicitly disabled action and true for a missing feature', () => {
    const permissions: AdminPermissions = { courses: { read: false, edit: true, delete: true } }
    expect(hasAction(permissions, 'courses', 'read')).toBe(false)
    expect(hasAction(permissions, 'courses', 'edit')).toBe(true)
    expect(hasAction(permissions, 'tutorials', 'delete')).toBe(true)
  })

  it('defaults every feature to all-on', () => {
    const permissions = defaultPermissions()
    expect(Object.keys(permissions)).toHaveLength(ADMIN_FEATURES.length)
    for (const feature of ADMIN_FEATURES) {
      expect(permissions[feature.key]).toEqual({ read: true, edit: true, delete: true })
    }
    expect(summarizePermissions(permissions)).toBe('Full access')
  })

  it('summarizes a partially disabled map', () => {
    const permissions = defaultPermissions()
    permissions.courses = { read: true, edit: false, delete: false }
    permissions.tutorials = { read: false, edit: false, delete: false }
    expect(summarizePermissions(permissions)).toBe('10/12 sections')
  })
})
