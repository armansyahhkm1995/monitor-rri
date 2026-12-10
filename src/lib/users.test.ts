import { describe, it, expect } from 'vitest'
import { canRemoveUser } from './users'
import type { AppUser } from '../types'

const u = (id: string, status: AppUser['status'] = 'aktif'): AppUser => ({
  id,
  name: id,
  email: `${id}@rri.co.id`,
  role: 'admin',
  status,
})

describe('canRemoveUser', () => {
  it('menolak menghapus akun yang sedang dipakai', () => {
    const r = canRemoveUser([u('a'), u('b')], 'a', 'a')
    expect(r.ok).toBe(false)
    expect(r.reason).toMatch(/sedang dipakai/)
  })

  it('menolak menghapus admin aktif terakhir', () => {
    const r = canRemoveUser([u('a'), u('b', 'nonaktif')], 'a', 'x')
    expect(r.ok).toBe(false)
    expect(r.reason).toMatch(/terakhir/)
  })

  it('mengizinkan menghapus admin lain bila masih ada admin aktif', () => {
    expect(canRemoveUser([u('a'), u('b')], 'b', 'a').ok).toBe(true)
  })

  it('mengizinkan menghapus pengguna nonaktif', () => {
    expect(canRemoveUser([u('a'), u('b', 'nonaktif')], 'b', 'a').ok).toBe(true)
  })
})

import { findDuplicateUser } from './users'
describe('findDuplicateUser', () => {
  const us = [
    { id: 'a', name: 'A', email: 'a@rri.co.id', nip: '123', role: 'admin' as const, status: 'aktif' as const },
    { id: 'b', name: 'B', email: 'b@rri.co.id', role: 'admin' as const, status: 'aktif' as const },
  ]
  it('mendeteksi email (tanpa spasi/huruf besar) dan NIP ganda', () => {
    expect(findDuplicateUser(us, ' A@RRI.co.id ', '', undefined)?.id).toBe('a')
    expect(findDuplicateUser(us, '', '123', undefined)?.id).toBe('a')
  })
  it('mengabaikan pengguna yang sedang diedit dan nilai kosong', () => {
    expect(findDuplicateUser(us, 'a@rri.co.id', '123', 'a')).toBeUndefined()
    expect(findDuplicateUser(us, '', '', undefined)).toBeUndefined()
  })
})
