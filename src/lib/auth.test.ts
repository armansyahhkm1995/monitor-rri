import { describe, expect, it } from 'vitest'
import { ALL_PERMISSIONS } from './izin'
import { addAccount, findAccount, parseAccounts, removeAccount, setAccountActive, updateAccount, type Account, type AccountInput } from './auth'

const acc = (o: Partial<Account> & Pick<Account, 'id'>): Account => ({
  name: 'Uji', email: `${o.id}@contoh.id`, nip: '', password: 'rahasia-uji', active: true, role: 'user', permissions: ['studio.lihat'], ...o,
})
const accounts: Account[] = [
  acc({ id: 'a', name: 'Uji Satu', email: 'Uji.Satu@contoh.id', nip: '1234567890', role: 'admin', permissions: ALL_PERMISSIONS }),
  acc({ id: 'b', name: 'Uji Dua', email: 'uji.dua@contoh.id', nip: '0987654321', active: false }),
  acc({ id: 'c', name: 'Uji Tiga' }),
]
const input = (o: Partial<AccountInput> = {}): AccountInput => ({
  name: 'Baru', email: 'baru@contoh.id', nip: '', password: 'sandi-panjang', role: 'user', permissions: ['studio.lihat'], ...o,
})

describe('findAccount', () => {
  it('cocok dengan email tanpa membedakan huruf dan spasi di tepi', () => {
    expect(findAccount(accounts, '  uji.satu@CONTOH.id ', 'rahasia-uji')?.id).toBe('a')
  })
  it('cocok dengan NIP', () => {
    expect(findAccount(accounts, '1234567890', 'rahasia-uji')?.id).toBe('a')
  })
  it('menolak kata sandi salah, akun tidak aktif, akun tak ada, dan isian kosong', () => {
    expect(findAccount(accounts, '1234567890', 'Rahasia-uji')).toBeNull()
    expect(findAccount(accounts, 'uji.dua@contoh.id', 'rahasia-uji')).toBeNull()
    expect(findAccount(accounts, 'tidak.ada@contoh.id', 'x')).toBeNull()
    expect(findAccount(accounts, '', '')).toBeNull()
  })
})

describe('addAccount', () => {
  it('menambah akun aktif dengan id baru dan izin yang bersih', () => {
    const r = addAccount(accounts, input({ permissions: ['studio.lihat', 'ngawur'] as never }))
    expect(r.ok).toBe(true)
    if (r.ok) {
      const added = r.accounts[r.accounts.length - 1]
      expect(added).toMatchObject({ name: 'Baru', active: true, role: 'user', permissions: ['studio.lihat'] })
      expect(new Set(r.accounts.map((x) => x.id)).size).toBe(4)
    }
  })
  it('membuang izin blok bila izin lihat tab-nya tidak dicentang', () => {
    const r = addAccount(accounts, input({ permissions: ['studio.lihat', 'transmisi.ppm', 'transmisi.rute', 'riwayat.unduh'] }))
    expect(r.ok && r.accounts[r.accounts.length - 1].permissions).toEqual(['studio.lihat'])
  })
  it('admin otomatis memegang semua izin', () => {
    const r = addAccount(accounts, input({ role: 'admin', permissions: [] }))
    expect(r.ok && r.accounts[r.accounts.length - 1].permissions).toEqual(ALL_PERMISSIONS)
  })
  it('menolak nama kosong, email tidak valid, sandi pendek, dan email atau NIP kembar', () => {
    expect(addAccount(accounts, input({ name: ' ' }))).toMatchObject({ ok: false })
    expect(addAccount(accounts, input({ email: 'bukan-email' }))).toMatchObject({ ok: false })
    expect(addAccount(accounts, input({ password: 'pendek' }))).toMatchObject({ ok: false })
    expect(addAccount(accounts, input({ email: 'UJI.SATU@contoh.id' }))).toMatchObject({ ok: false })
    expect(addAccount(accounts, input({ nip: '1234567890' }))).toMatchObject({ ok: false })
  })
})

describe('updateAccount', () => {
  it('mengubah data dan izin; sandi kosong berarti tidak diubah', () => {
    const r = updateAccount(accounts, 'c', input({ name: 'Tiga Baru', email: 'c@contoh.id', password: '', permissions: ['riwayat.lihat'] }), 'a')
    expect(r.ok).toBe(true)
    if (r.ok) expect(r.accounts.find((x) => x.id === 'c')).toMatchObject({ name: 'Tiga Baru', password: 'rahasia-uji', permissions: ['riwayat.lihat'] })
  })
  it('boleh mempertahankan email sendiri, tapi menolak email milik akun lain', () => {
    expect(updateAccount(accounts, 'c', input({ email: 'c@contoh.id', password: '' }), 'a').ok).toBe(true)
    expect(updateAccount(accounts, 'c', input({ email: 'uji.dua@contoh.id', password: '' }), 'a')).toMatchObject({ ok: false })
  })
  it('menolak sandi baru yang pendek', () => {
    expect(updateAccount(accounts, 'c', input({ email: 'c@contoh.id', password: 'pendek' }), 'a')).toMatchObject({ ok: false })
  })
  it('admin tidak bisa menurunkan perannya sendiri', () => {
    expect(updateAccount(accounts, 'a', input({ email: 'uji.satu@contoh.id', password: '', role: 'user' }), 'a')).toMatchObject({ ok: false })
  })
  it('admin terakhir tidak bisa diturunkan oleh admin lain', () => {
    const solo = [acc({ id: 'a', role: 'admin', permissions: ALL_PERMISSIONS }), acc({ id: 'x', role: 'admin', active: false, permissions: ALL_PERMISSIONS })]
    expect(updateAccount(solo, 'a', input({ email: 'a@contoh.id', password: '', role: 'user' }), 'x')).toMatchObject({ ok: false })
  })
})

describe('removeAccount dan setAccountActive', () => {
  it('menghapus akun biasa', () => {
    const r = removeAccount(accounts, 'c', 'a')
    expect(r.ok && r.accounts.map((x) => x.id)).toEqual(['a', 'b'])
  })
  it('tidak bisa menghapus atau menonaktifkan diri sendiri', () => {
    expect(removeAccount(accounts, 'a', 'a')).toMatchObject({ ok: false })
    expect(setAccountActive(accounts, 'a', false, 'a')).toMatchObject({ ok: false })
  })
  it('tidak bisa menghapus atau menonaktifkan admin aktif terakhir', () => {
    const two = [...accounts, acc({ id: 'd', role: 'admin', permissions: ALL_PERMISSIONS })]
    expect(removeAccount(two, 'a', 'd').ok).toBe(true)
    const only = [accounts[0], acc({ id: 'd', role: 'admin', active: false, permissions: ALL_PERMISSIONS })]
    expect(removeAccount(only, 'a', 'd')).toMatchObject({ ok: false })
    expect(setAccountActive(only, 'a', false, 'd')).toMatchObject({ ok: false })
  })
  it('mengaktifkan dan menonaktifkan akun biasa', () => {
    const r = setAccountActive(accounts, 'b', true, 'a')
    expect(r.ok && r.accounts.find((x) => x.id === 'b')?.active).toBe(true)
  })
})

describe('parseAccounts', () => {
  it('menerima daftar sah dan menyaring izin', () => {
    const r = parseAccounts(JSON.stringify([{ ...accounts[2], permissions: ['studio.lihat', 'ngawur'] }, ...accounts.slice(0, 1)]))
    expect(r?.[0].permissions).toEqual(['studio.lihat'])
  })
  it('null untuk rusak, bukan daftar, atau tanpa admin aktif', () => {
    expect(parseAccounts('{rusak')).toBeNull()
    expect(parseAccounts('{}')).toBeNull()
    expect(parseAccounts(JSON.stringify([{ id: 1 }]))).toBeNull()
    expect(parseAccounts(JSON.stringify([accounts[2]]))).toBeNull()
    expect(parseAccounts(null)).toBeNull()
  })
})
