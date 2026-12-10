import { describe, it, expect } from 'vitest'
import { parseThresholds, sanitizeList, sanitizeThresholds } from './validate'
import { closeAlertsFor } from './alerts'
import type { Alert } from '../types'

describe('parseThresholds', () => {
  it('menolak kolom kosong atau spasi saja (bukan 0 dB)', () => {
    expect(parseThresholds({ silenceDb: '', silenceSeconds: '10', staleSeconds: '5' }).ok).toBe(false)
    expect(parseThresholds({ silenceDb: '  ', silenceSeconds: '10', staleSeconds: '5' }).ok).toBe(false)
  })
  it('menolak durasi non-bilangan-bulat dan di luar rentang', () => {
    expect(parseThresholds({ silenceDb: '-50', silenceSeconds: '1.5', staleSeconds: '5' }).ok).toBe(false)
    expect(parseThresholds({ silenceDb: '5', silenceSeconds: '10', staleSeconds: '5' }).ok).toBe(false)
  })
  it('menerima nilai sah', () => {
    const r = parseThresholds({ silenceDb: '-50', silenceSeconds: '10', staleSeconds: '5' })
    expect(r).toEqual({ ok: true, value: { silenceDb: -50, silenceSeconds: 10, staleSeconds: 5 } })
  })
})

describe('sanitize penyimpanan rusak', () => {
  it('sanitizeList: bukan array atau elemen tak valid kembali ke fallback', () => {
    const ok = (x: unknown): x is { id: string } => typeof x === 'object' && x !== null && typeof (x as { id?: unknown }).id === 'string'
    expect(sanitizeList(null, ok, [{ id: 'f' }])).toEqual([{ id: 'f' }])
    expect(sanitizeList({}, ok, [{ id: 'f' }])).toEqual([{ id: 'f' }])
    expect(sanitizeList([{ id: 'a' }, 3], ok, [{ id: 'f' }])).toEqual([{ id: 'f' }])
    expect(sanitizeList([{ id: 'a' }], ok, [{ id: 'f' }])).toEqual([{ id: 'a' }])
  })
  it('sanitizeThresholds: field hilang diisi default', () => {
    const d = { silenceDb: -50, silenceSeconds: 10, staleSeconds: 5 }
    expect(sanitizeThresholds({ silenceDb: -40 }, d)).toEqual({ silenceDb: -40, silenceSeconds: 10, staleSeconds: 5 })
    expect(sanitizeThresholds('x', d)).toEqual(d)
  })
})

describe('closeAlertsFor', () => {
  const a = (id: string, studioId: string, resolvedAt?: number): Alert => ({ id, studioId, studioName: studioId, kind: 'hening', level: 'peringatan', startedAt: 1, resolvedAt })
  it('menutup hanya peringatan terbuka milik studio itu', () => {
    const r = closeAlertsFor([a('1', 's1'), a('2', 's2'), a('3', 's1', 5)], 's1', 99)
    expect(r.map((x) => x.resolvedAt)).toEqual([99, undefined, 5])
  })
})
