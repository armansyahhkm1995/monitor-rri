import type { AppUser } from '../types'

export function canRemoveUser(
  users: AppUser[],
  id: string,
  currentUserId: string,
): { ok: boolean; reason?: string } {
  if (id === currentUserId) {
    return { ok: false, reason: 'Akun yang sedang dipakai tidak dapat dihapus.' }
  }
  const target = users.find((u) => u.id === id)
  if (target && target.status === 'aktif') {
    const activeAdmins = users.filter((u) => u.role === 'admin' && u.status === 'aktif')
    if (activeAdmins.length <= 1) {
      return { ok: false, reason: 'Admin aktif terakhir tidak dapat dihapus.' }
    }
  }
  return { ok: true }
}
