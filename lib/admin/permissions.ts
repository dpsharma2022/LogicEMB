export const ADMIN_FEATURES: { key: string; label: string }[] = [
  { key: 'dashboard', label: 'Dashboard' },
  { key: 'courses', label: 'Courses' },
  { key: 'tutorials', label: 'Tutorials' },
  { key: 'topics', label: 'Topics' },
  { key: 'projects', label: 'Projects' },
  { key: 'careers', label: 'Careers' },
  { key: 'users', label: 'Users' },
  { key: 'visitors', label: 'Visitors' },
  { key: 'community', label: 'Community' },
  { key: 'analytics', label: 'Analytics' },
  { key: 'settings', label: 'Settings' },
  { key: 'admins', label: 'Admins' },
]

export const PERMISSION_ACTIONS = ['read', 'edit', 'delete'] as const

export type PermissionAction = (typeof PERMISSION_ACTIONS)[number]

export type AdminPermissions = Record<string, { read: boolean; edit: boolean; delete: boolean }>

/** Every feature with all three actions enabled. */
export function defaultPermissions(): AdminPermissions {
  return ADMIN_FEATURES.reduce<AdminPermissions>((acc, feature) => {
    acc[feature.key] = { read: true, edit: true, delete: true }
    return acc
  }, {})
}

/**
 * `null`/`undefined` means full access. A missing feature key also means full access.
 * Only an explicit entry with a falsy flag denies the action.
 */
export function hasAction(
  permissions: AdminPermissions | null | undefined,
  feature: string,
  action: PermissionAction
): boolean {
  if (!permissions) return true
  const entry = permissions[feature]
  if (!entry) return true
  return Boolean(entry[action])
}

/** `false` only when an explicit entry exists AND all three actions are disabled. */
export function isFeatureVisible(
  permissions: AdminPermissions | null | undefined,
  feature: string
): boolean {
  if (!permissions) return true
  const entry = permissions[feature]
  if (!entry) return true
  return Boolean(entry.read || entry.edit || entry.delete)
}

export function summarizePermissions(permissions: AdminPermissions | null | undefined): string {
  if (!permissions) return 'Full access'
  const total = ADMIN_FEATURES.length
  const enabled = ADMIN_FEATURES.filter((feature) => {
    const entry = permissions[feature.key]
    return Boolean(entry && entry.read && entry.edit && entry.delete)
  }).length
  if (enabled === total) return 'Full access'
  return `${enabled}/${total} sections`
}
