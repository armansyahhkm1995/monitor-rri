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

export function findDuplicateUser<U extends { id: string; email: string; nip?: string }>(
  users: U[],
  email: string,
  nip: string,
  exceptId: string | undefined,
): U | undefined {
  const e = email.trim().toLowerCase()
  const n = nip.trim()
  return users.find((u) => u.id !== exceptId && ((e && u.email.trim().toLowerCase() === e) || (n && u.nip === n)))
}
