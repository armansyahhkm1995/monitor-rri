import { describe, it, expect } from 'vitest'
import { nextListening, nextListeningOnNavigate } from './listen'

describe('nextListening', () => {
  it('mulai mendengar studio baru saat belum ada yang didengar', () => {
    expect(nextListening(null, 'A')).toBe('A')
  })

  it('mendengar studio B menghentikan studio A', () => {
    expect(nextListening('A', 'B')).toBe('B')
  })

  it('menekan studio yang sama menghentikan', () => {
    expect(nextListening('A', 'A')).toBe(null)
  })

  it('stop eksplisit menghasilkan null', () => {
    expect(nextListening('A', null)).toBe(null)
  })
})

describe('nextListeningOnNavigate', () => {
  it('tetap mendengar di Dashboard dan Detail Studio', () => {
    expect(nextListeningOnNavigate('A', 'dashboard')).toBe('A')
    expect(nextListeningOnNavigate('A', 'studio_detail')).toBe('A')
  })

  it('berhenti saat pindah ke halaman lain', () => {
    expect(nextListeningOnNavigate('A', 'riwayat')).toBe(null)
    expect(nextListeningOnNavigate('A', 'wall')).toBe(null)
  })
})

import { listenBlockReason } from './listen'
import type { DerivedStatus } from './status'

const ok: DerivedStatus = { status: 'aktif', audio: 'ada_sinyal', stale: false }

describe('listenBlockReason', () => {
  it('null saat audio tersedia dan data segar', () => {
    expect(listenBlockReason(ok)).toBeNull()
  })

  it('menolak saat audio tidak tersedia', () => {
    expect(listenBlockReason({ ...ok, status: 'tidak_terhubung', audio: 'tidak_tersedia' })).toMatch(/tidak tersedia/i)
  })

  it('menolak saat data usang', () => {
    expect(listenBlockReason({ ...ok, stale: true })).toMatch(/usang/i)
  })
})
