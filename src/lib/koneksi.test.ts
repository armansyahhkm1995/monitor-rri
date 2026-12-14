import { describe, expect, it } from 'vitest'
import { STALE_AFTER_MS, connectionState } from './koneksi'

describe('connectionState', () => {
  const started = 1_000_000
  it('tersambung bila permintaan terakhir berhasil', () => {
    expect(connectionState({ failing: false, lastOkMs: 5, startedMs: started, nowMs: started + 999_999 })).toBe('tersambung')
  })
  it('menyambung ulang bila gagal tapi data masih segar', () => {
    expect(connectionState({ failing: true, lastOkMs: started + 100, startedMs: started, nowMs: started + 100 + STALE_AFTER_MS - 1 })).toBe('menyambung')
  })
  it('usang bila gagal dan data lebih tua dari batas', () => {
    expect(connectionState({ failing: true, lastOkMs: started + 100, startedMs: started, nowMs: started + 100 + STALE_AFTER_MS })).toBe('usang')
  })
  it('bila belum pernah berhasil, umur dihitung dari awal halaman dibuka', () => {
    expect(connectionState({ failing: true, lastOkMs: null, startedMs: started, nowMs: started + 1000 })).toBe('menyambung')
    expect(connectionState({ failing: true, lastOkMs: null, startedMs: started, nowMs: started + STALE_AFTER_MS })).toBe('usang')
  })
})
