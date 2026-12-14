import { describe, expect, it } from 'vitest'
import { addToasts, TOAST_AUTO_DISMISS_MS, visibleToasts, type Toast } from './toast'

const warn = { level: 'peringatan' as const, text: 'Suhu tinggi' }
const crit = { level: 'kritis' as const, text: 'PSU 2 gagal' }

describe('addToasts', () => {
  it('memberi id berurutan mulai dari nextId', () => {
    const out = addToasts([], [warn, crit], 1000, 7)
    expect(out.map((t) => t.id)).toEqual([7, 8])
  })
  it('peringatan kedaluwarsa setelah batas waktu, kritis tidak pernah kedaluwarsa sendiri', () => {
    const [w, c] = addToasts([], [warn, crit], 1000, 1)
    expect(w.expiresAtMs).toBe(1000 + TOAST_AUTO_DISMISS_MS)
    expect(c.expiresAtMs).toBeNull()
  })
  it('membuang toast yang sudah kedaluwarsa saat menambah yang baru', () => {
    const old: Toast = { id: 1, level: 'peringatan', text: 'lama', expiresAtMs: 500 }
    const out = addToasts([old], [crit], 1000, 2)
    expect(out.map((t) => t.text)).toEqual(['PSU 2 gagal'])
  })
})

describe('visibleToasts', () => {
  const list: Toast[] = [
    { id: 1, level: 'peringatan', text: 'a', expiresAtMs: 2000 },
    { id: 2, level: 'kritis', text: 'b', expiresAtMs: null },
  ]
  it('menyembunyikan toast yang sudah lewat batas, tanpa timer', () => {
    expect(visibleToasts(list, 1999).map((t) => t.id)).toEqual([1, 2])
    expect(visibleToasts(list, 2000).map((t) => t.id)).toEqual([2])
  })
})
