import { describe, expect, it } from 'vitest'
import { ALL_PERMISSIONS, allowedPages, hasPermission, resolvePage, sanitizePermissions } from './izin'

const admin = { role: 'admin' as const, permissions: [] }
const user = (permissions: string[]) => ({ role: 'user' as const, permissions: sanitizePermissions(permissions) })

describe('daftar izin', () => {
  it('berisi 16 izin tanpa layar penuh', () => {
    expect(ALL_PERMISSIONS).toHaveLength(16)
    expect(ALL_PERMISSIONS).not.toContain('studio.layar_penuh')
  })
})

describe('sanitizePermissions', () => {
  it('membuang izin tak dikenal, duplikat, dan bukan teks', () => {
    expect(sanitizePermissions(['studio.lihat', 'studio.lihat', 'ngawur', 5, null])).toEqual(['studio.lihat'])
    expect(sanitizePermissions('studio.lihat')).toEqual([])
  })
})

describe('hasPermission', () => {
  it('admin selalu punya semua izin', () => {
    expect(hasPermission(admin, 'kesehatan.jaringan')).toBe(true)
  })
  it('user punya izin hanya bila dicentang', () => {
    const u = user(['studio.lihat', 'studio.kartu'])
    expect(hasPermission(u, 'studio.kartu')).toBe(true)
    expect(hasPermission(u, 'studio.loudness')).toBe(false)
  })
  it('izin blok tidak berlaku bila izin lihat tab-nya mati', () => {
    expect(hasPermission(user(['studio.kartu']), 'studio.kartu')).toBe(false)
  })
})

describe('allowedPages dan resolvePage', () => {
  it('admin melihat empat tab ditambah Pengguna dan Notifikasi', () => {
    expect(allowedPages(admin)).toEqual(['studio', 'transmisi', 'kesehatan', 'riwayat', 'pengguna', 'notifikasi', 'katalog'])
  })
  it('user hanya tab yang izin lihat-nya aktif, tanpa Pengguna dan Notifikasi', () => {
    expect(allowedPages(user(['riwayat.lihat', 'studio.lihat']))).toEqual(['studio', 'riwayat'])
    expect(resolvePage(user(['studio.lihat']), 'notifikasi')).toBe('studio')
  })
  it('resolvePage memakai tab diminta bila boleh, kalau tidak tab pertama yang boleh', () => {
    const u = user(['transmisi.lihat', 'riwayat.lihat'])
    expect(resolvePage(u, 'riwayat')).toBe('riwayat')
    expect(resolvePage(u, 'studio')).toBe('transmisi')
    expect(resolvePage(u, 'pengguna')).toBe('transmisi')
  })
  it('resolvePage null bila tidak ada tab yang boleh', () => {
    expect(resolvePage(user([]), 'studio')).toBeNull()
  })
})
