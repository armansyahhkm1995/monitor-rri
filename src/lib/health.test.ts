import { describe, it, expect } from 'vitest'
import { computeSourceHealth } from './health'
import type { Studio } from '../types'
import type { Runtime } from '../sim/engine'

const studio = (id: string): Studio => ({ id, name: id, enabled: true, emberPath: '', streamAddr: '', channels: [] })
const rt = (ember: boolean, stream: boolean): Runtime => ({
  signals: { emberConnected: ember, streamAvailable: stream, levelDb: -20, activeChannels: 1, lastUpdateMs: 0 },
  levelL: -20,
  levelR: -20,
  silentFor: 0,
  derived: { status: 'aktif', audio: 'ada_sinyal', stale: false },
})

describe('computeSourceHealth', () => {
  const studios = [studio('a'), studio('b')]

  it('semua normal: ember dan audio ok, server ok', () => {
    const h = computeSourceHealth(studios, { a: rt(true, true), b: rt(true, true) }, true)
    expect(h.ember.level).toBe('ok')
    expect(h.audio.level).toBe('ok')
    expect(h.server.level).toBe('ok')
  })

  it('satu studio Ember+ putus: sebagian dan menyebut studio terdampak', () => {
    const h = computeSourceHealth(studios, { a: rt(false, true), b: rt(true, true) }, true)
    expect(h.ember.level).toBe('sebagian')
    expect(h.ember.affected).toEqual(['a'])
  })

  it('semua studio stream gagal: audio gagal', () => {
    const h = computeSourceHealth(studios, { a: rt(true, false), b: rt(true, false) }, true)
    expect(h.audio.level).toBe('gagal')
  })

  it('server mati: server gagal, ember dan audio tidak diketahui', () => {
    const h = computeSourceHealth(studios, { a: rt(true, true), b: rt(true, true) }, false)
    expect(h.server.level).toBe('gagal')
    expect(h.ember.level).toBe('tidak_diketahui')
    expect(h.audio.level).toBe('tidak_diketahui')
  })

  it('tanpa studio aktif: tidak diketahui', () => {
    const h = computeSourceHealth([], {}, true)
    expect(h.ember.level).toBe('tidak_diketahui')
  })
})
