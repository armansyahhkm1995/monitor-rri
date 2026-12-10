import { describe, it, expect } from 'vitest'
import { deriveStudioStatus, type StudioSignals, type Thresholds } from './status'

const T: Thresholds = { silenceDb: -50, silenceSeconds: 10, staleSeconds: 5 }
const NOW = 1_000_000

const base: StudioSignals = {
  emberConnected: true,
  streamAvailable: true,
  levelDb: -20,
  activeChannels: 1,
  lastUpdateMs: NOW,
}

describe('deriveStudioStatus', () => {
  it('Ember+ putus menghasilkan tidak_terhubung dan audio tidak_tersedia, bukan hening', () => {
    const r = deriveStudioStatus({ ...base, emberConnected: false }, 999, NOW, T)
    expect(r.status).toBe('tidak_terhubung')
    expect(r.audio).toBe('tidak_tersedia')
  })

  it('stream tidak tersedia saat Ember+ jalan menandai audio tidak_tersedia', () => {
    const r = deriveStudioStatus({ ...base, streamAvailable: false, levelDb: null }, 0, NOW, T)
    expect(r.audio).toBe('tidak_tersedia')
    expect(r.status).toBe('perlu_perhatian')
  })

  it('channel aktif dengan hening >= ambang menjadi perlu_perhatian', () => {
    const r = deriveStudioStatus({ ...base, levelDb: -80 }, 10, NOW, T)
    expect(r.audio).toBe('hening')
    expect(r.status).toBe('perlu_perhatian')
  })

  it('channel aktif dan ada sinyal menjadi aktif', () => {
    const r = deriveStudioStatus(base, 0, NOW, T)
    expect(r.status).toBe('aktif')
    expect(r.audio).toBe('ada_sinyal')
  })

  it('tanpa channel aktif menjadi siaga walau level rendah', () => {
    const r = deriveStudioStatus({ ...base, activeChannels: 0, levelDb: -80 }, 60, NOW, T)
    expect(r.status).toBe('siaga')
  })

  it('tidak ada pembaruan melewati ambang usang menandai stale', () => {
    const r = deriveStudioStatus({ ...base, lastUpdateMs: NOW - 6000 }, 0, NOW, T)
    expect(r.stale).toBe(true)
  })

  it('pembaruan di dalam ambang tidak stale', () => {
    const r = deriveStudioStatus({ ...base, lastUpdateMs: NOW - 4000 }, 0, NOW, T)
    expect(r.stale).toBe(false)
  })
})
