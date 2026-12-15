import { describe, expect, it } from 'vitest'
import { navGroups, PAGE_LABEL } from './menu'
import { sanitizePermissions } from './izin'

const admin = { role: 'admin' as const, permissions: [] }
const user = (p: string[]) => ({ role: 'user' as const, permissions: sanitizePermissions(p) })

describe('navGroups', () => {
  it('admin: kelompok MONITORING (empat halaman) lalu ADMIN (Pengguna, Notifikasi)', () => {
    expect(navGroups(admin)).toEqual([
      { title: 'MONITORING', pages: ['studio', 'transmisi', 'kesehatan', 'riwayat'] },
      { title: 'ADMIN', pages: ['pengguna', 'notifikasi', 'katalog'] },
    ])
  })
  it('pengguna biasa: hanya MONITORING sesuai izin, tanpa kelompok ADMIN', () => {
    expect(navGroups(user(['studio.lihat', 'riwayat.lihat']))).toEqual([{ title: 'MONITORING', pages: ['studio', 'riwayat'] }])
  })
  it('tanpa izin apa pun tidak ada kelompok', () => {
    expect(navGroups(user([]))).toEqual([])
  })
})

describe('PAGE_LABEL', () => {
  it('punya nama untuk setiap halaman', () => {
    expect(Object.keys(PAGE_LABEL).sort()).toEqual(['katalog', 'kesehatan', 'notifikasi', 'pengguna', 'riwayat', 'studio', 'transmisi'])
    expect(PAGE_LABEL.notifikasi).toBe('Notifikasi WhatsApp')
    expect(PAGE_LABEL.katalog).toBe('Katalog Status UI')
  })
})
