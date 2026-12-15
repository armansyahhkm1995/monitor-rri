// Akun prototipe: hanya tampilan, tanpa backend. Kata sandi disimpan terbuka di browser, jadi JANGAN dipakai sebagai pengamanan sungguhan.
import { ALL_PERMISSIONS, dropOrphanPermissions, sanitizePermissions, type Permission, type Role } from './izin'

export interface Account {
  id: string
  name: string
  email: string
  nip: string
  password: string
  active: boolean
  role: Role
  permissions: Permission[]
}

export interface AccountInput {
  name: string
  email: string
  nip: string
  /** Kosong saat mengedit berarti sandi tidak diubah */
  password: string
  role: Role
  permissions: Permission[]
}

export type AccountResult = { ok: true; accounts: Account[] } | { ok: false; error: string }

export const MIN_PASSWORD_LENGTH = 8

export const DEMO_ACCOUNTS: Account[] = [
  { id: 'u1', name: 'Cameron Newton', email: 'admin123@rri.co.id', nip: '198001012005011001', password: 'admin123', active: true, role: 'admin', permissions: ALL_PERMISSIONS },
  {
    id: 'u2',
    name: 'Dewi Lestari',
    email: 'dewi.lestari@rri.co.id',
    nip: '198505152010012002',
    password: 'admin123',
    active: true,
    role: 'user',
    permissions: ['studio.lihat', 'studio.ringkasan', 'studio.kartu', 'studio.loudness', 'studio.dengar', 'riwayat.lihat'],
  },
]

const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase()
const fail = (error: string): AccountResult => ({ ok: false, error })
const isActiveAdmin = (a: Account) => a.role === 'admin' && a.active

export function findAccount(accounts: Account[], identity: string, password: string): Account | null {
  const id = identity.trim().toLowerCase()
  if (!id || !password) return null
  return accounts.find((a) => a.active && (a.email.toLowerCase() === id || a.nip === id) && a.password === password) ?? null
}

function checkInput(accounts: Account[], i: AccountInput, editingId: string | null): string | null {
  if (!i.name.trim()) return 'Nama wajib diisi.'
  if (!/^\S+@\S+\.\S+$/.test(i.email.trim())) return 'Format email tidak valid.'
  const others = accounts.filter((a) => a.id !== editingId)
  if (others.some((a) => same(a.email, i.email))) return 'Email sudah dipakai akun lain.'
  if (i.nip.trim() && others.some((a) => a.nip === i.nip.trim())) return 'NIP sudah dipakai akun lain.'
  const mustHavePassword = editingId === null || i.password !== ''
  if (mustHavePassword && i.password.length < MIN_PASSWORD_LENGTH) return `Kata sandi minimal ${MIN_PASSWORD_LENGTH} karakter.`
  return null
}

const permissionsFor = (i: AccountInput): Permission[] => (i.role === 'admin' ? ALL_PERMISSIONS : dropOrphanPermissions(sanitizePermissions(i.permissions)))

export function addAccount(accounts: Account[], i: AccountInput): AccountResult {
  const error = checkInput(accounts, i, null)
  if (error) return fail(error)
  const nextNumber = Math.max(0, ...accounts.map((a) => Number(a.id.replace(/\D/g, '')) || 0)) + 1
  const added: Account = {
    id: `u${nextNumber}`,
    name: i.name.trim(),
    email: i.email.trim(),
    nip: i.nip.trim(),
    password: i.password,
    active: true,
    role: i.role,
    permissions: permissionsFor(i),
  }
  return { ok: true, accounts: [...accounts, added] }
}

export function updateAccount(accounts: Account[], id: string, i: AccountInput, actingId: string): AccountResult {
  const current = accounts.find((a) => a.id === id)
  if (!current) return fail('Akun tidak ditemukan.')
  const error = checkInput(accounts, i, id)
  if (error) return fail(error)
  if (current.role === 'admin' && i.role !== 'admin') {
    if (id === actingId) return fail('Anda tidak bisa menurunkan peran akun sendiri.')
    if (current.active && accounts.filter(isActiveAdmin).length <= 1) return fail('Harus ada minimal satu admin aktif.')
  }
  const updated: Account = {
    ...current,
    name: i.name.trim(),
    email: i.email.trim(),
    nip: i.nip.trim(),
    password: i.password === '' ? current.password : i.password,
    role: i.role,
    permissions: permissionsFor(i),
  }
  return { ok: true, accounts: accounts.map((a) => (a.id === id ? updated : a)) }
}

export function removeAccount(accounts: Account[], id: string, actingId: string): AccountResult {
  const target = accounts.find((a) => a.id === id)
  if (!target) return fail('Akun tidak ditemukan.')
  if (id === actingId) return fail('Anda tidak bisa menghapus akun sendiri.')
  if (isActiveAdmin(target) && accounts.filter(isActiveAdmin).length <= 1) return fail('Harus ada minimal satu admin aktif.')
  return { ok: true, accounts: accounts.filter((a) => a.id !== id) }
}

export function setAccountActive(accounts: Account[], id: string, active: boolean, actingId: string): AccountResult {
  const target = accounts.find((a) => a.id === id)
  if (!target) return fail('Akun tidak ditemukan.')
  if (!active) {
    if (id === actingId) return fail('Anda tidak bisa menonaktifkan akun sendiri.')
    if (isActiveAdmin(target) && accounts.filter(isActiveAdmin).length <= 1) return fail('Harus ada minimal satu admin aktif.')
  }
  return { ok: true, accounts: accounts.map((a) => (a.id === id ? { ...a, active } : a)) }
}

/** Membaca daftar akun dari penyimpanan. null bila rusak atau tidak ada admin aktif (pemanggil memakai akun bawaan). */
export function parseAccounts(raw: string | null): Account[] | null {
  if (!raw) return null
  let json: unknown
  try {
    json = JSON.parse(raw)
  } catch {
    return null
  }
  if (!Array.isArray(json) || json.length === 0) return null
  const out: Account[] = []
  for (const x of json) {
    if (typeof x !== 'object' || x === null) return null
    const o = x as Record<string, unknown>
    if (typeof o.id !== 'string' || typeof o.name !== 'string' || typeof o.email !== 'string' || typeof o.password !== 'string') return null
    const role: Role = o.role === 'admin' ? 'admin' : 'user'
    out.push({
      id: o.id,
      name: o.name,
      email: o.email,
      nip: typeof o.nip === 'string' ? o.nip : '',
      password: o.password,
      active: o.active !== false,
      role,
      permissions: role === 'admin' ? ALL_PERMISSIONS : sanitizePermissions(o.permissions),
    })
  }
  return out.some(isActiveAdmin) ? out : null
}
