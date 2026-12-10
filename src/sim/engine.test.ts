import { describe, it, expect } from 'vitest'
import { stepStudio } from './engine'
import type { Studio } from '../types'
import type { Thresholds } from '../lib/status'

const T: Thresholds = { silenceDb: -50, silenceSeconds: 3, staleSeconds: 5 }
const studio: Studio = {
  id: 's1',
  name: 'Studio 1',
  enabled: true,
  emberPath: '1.1.1',
  streamAddr: 'rtsp://x',
  channels: [
    { id: 'c1', name: 'Mic 1', on: true, faderDb: -6 },
    { id: 'c2', name: 'Mic 2', on: false, faderDb: null },
  ],
}

describe('stepStudio', () => {
  it('skenario normal menghasilkan studio aktif dengan sinyal', () => {
    const r = stepStudio(undefined, studio, 'normal', true, 1000, T)
    expect(r.derived.status).toBe('aktif')
    expect(r.derived.audio).toBe('ada_sinyal')
    expect(r.levelL).not.toBeNull()
  })

  it('studio tanpa channel aktif menjadi siaga', () => {
    const quiet = { ...studio, channels: studio.channels.map((c) => ({ ...c, on: false })) }
    const r = stepStudio(undefined, quiet, 'normal', true, 1000, T)
    expect(r.derived.status).toBe('siaga')
  })

  it('skenario hening: setelah ambang detik menjadi perlu_perhatian', () => {
    let r = stepStudio(undefined, studio, 'hening', true, 1000, T)
    for (let i = 1; i <= 3; i++) r = stepStudio(r, studio, 'hening', true, 1000 + i * 1000, T)
    expect(r.derived.status).toBe('perlu_perhatian')
    expect(r.derived.audio).toBe('hening')
  })

  it('Ember+ putus: status tidak_terhubung dan data berhenti diperbarui lalu menjadi stale', () => {
    const ok = stepStudio(undefined, studio, 'normal', true, 1000, T)
    const cut = stepStudio(ok, studio, 'ember_putus', true, 2000, T)
    expect(cut.derived.status).toBe('tidak_terhubung')
    expect(cut.signals.lastUpdateMs).toBe(1000)
    const later = stepStudio(cut, studio, 'ember_putus', true, 7000, T)
    expect(later.derived.stale).toBe(true)
    expect(later.derived.audio).toBe('tidak_tersedia')
  })

  it('stream gagal: audio tidak tersedia, level null, perlu_perhatian', () => {
    const r = stepStudio(undefined, studio, 'stream_gagal', true, 1000, T)
    expect(r.derived.audio).toBe('tidak_tersedia')
    expect(r.levelL).toBeNull()
    expect(r.derived.status).toBe('perlu_perhatian')
  })

  it('server Monitor mati: data membeku dan semua menjadi stale', () => {
    const ok = stepStudio(undefined, studio, 'normal', true, 1000, T)
    const down = stepStudio(ok, studio, 'normal', false, 8000, T)
    expect(down.signals.lastUpdateMs).toBe(1000)
    expect(down.derived.stale).toBe(true)
  })
})
