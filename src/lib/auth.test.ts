import { describe, expect, it } from 'vitest'
import { findAccount, type Account } from './auth'

const accounts: Account[] = [
  { id: 'a', name: 'Uji Satu', email: 'Uji.Satu@contoh.id', nip: '1234567890', password: 'rahasia-uji', active: true },
  { id: 'b', name: 'Uji Dua', email: 'uji.dua@contoh.id', nip: '0987654321', password: 'rahasia-dua', active: false },
]

describe('findAccount', () => {
  it('cocok dengan email tanpa membedakan huruf dan spasi di tepi', () => {
    expect(findAccount(accounts, '  uji.satu@CONTOH.id ', 'rahasia-uji')?.id).toBe('a')
  })
  it('cocok dengan NIP', () => {
    expect(findAccount(accounts, '1234567890', 'rahasia-uji')?.id).toBe('a')
  })
  it('menolak kata sandi salah (huruf besar-kecil dibedakan)', () => {
    expect(findAccount(accounts, '1234567890', 'Rahasia-uji')).toBeNull()
  })
  it('menolak akun tidak aktif dan akun yang tidak ada', () => {
    expect(findAccount(accounts, 'uji.dua@contoh.id', 'rahasia-dua')).toBeNull()
    expect(findAccount(accounts, 'tidak.ada@contoh.id', 'x')).toBeNull()
  })
  it('menolak isian kosong', () => {
    expect(findAccount(accounts, '', '')).toBeNull()
  })
})
