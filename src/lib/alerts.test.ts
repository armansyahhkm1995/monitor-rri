import { describe, it, expect } from 'vitest'
import { acknowledge } from './alerts'
import type { Alert } from '../types'

const mk = (over: Partial<Alert> = {}): Alert => ({
  id: 'a1',
  studioId: 's1',
  studioName: 'Studio 1',
  kind: 'hening',
  level: 'kritis',
  startedAt: 1000,
  ...over,
})

describe('acknowledge', () => {
  it('mencatat penangan pertama beserta waktu dan catatan', () => {
    const r = acknowledge([mk()], 'a1', 'Operator A', 2000, 'Dicek')
    expect(r[0].ackBy).toBe('Operator A')
    expect(r[0].ackAt).toBe(2000)
    expect(r[0].ackNote).toBe('Dicek')
  })

  it('acknowledge kedua tidak menimpa penangan pertama', () => {
    const first = acknowledge([mk()], 'a1', 'Operator A', 2000)
    const second = acknowledge(first, 'a1', 'Operator B', 3000)
    expect(second[0].ackBy).toBe('Operator A')
    expect(second[0].ackAt).toBe(2000)
  })

  it('tidak mengubah peringatan lain', () => {
    const r = acknowledge([mk(), mk({ id: 'a2' })], 'a1', 'Operator A', 2000)
    expect(r[1].ackBy).toBeUndefined()
  })
})

import { syncAlerts, alertKindFor } from './alerts'
import type { DerivedStatus } from './status'

const d = (over: Partial<DerivedStatus>): DerivedStatus => ({
  status: 'aktif',
  audio: 'ada_sinyal',
  stale: false,
  ...over,
})
const studio = { id: 's1', name: 'Studio 1' }
let n = 0
const newId = () => `id${++n}`

describe('alertKindFor', () => {
  it('memetakan status ke jenis peringatan', () => {
    expect(alertKindFor(d({ status: 'tidak_terhubung', audio: 'tidak_tersedia' }))).toBe('ember_putus')
    expect(alertKindFor(d({ status: 'perlu_perhatian', audio: 'tidak_tersedia' }))).toBe('stream_gagal')
    expect(alertKindFor(d({ status: 'perlu_perhatian', audio: 'hening' }))).toBe('hening')
    expect(alertKindFor(d({ status: 'aktif' }))).toBe(null)
    expect(alertKindFor(d({ status: 'siaga' }))).toBe(null)
  })
})

describe('syncAlerts', () => {
  it('membuka peringatan baru saat studio perlu perhatian', () => {
    const r = syncAlerts([], studio, d({ status: 'perlu_perhatian', audio: 'hening' }), 1000, newId)
    expect(r).toHaveLength(1)
    expect(r[0].kind).toBe('hening')
    expect(r[0].resolvedAt).toBeUndefined()
  })

  it('tidak menggandakan peringatan yang masih terbuka dengan jenis sama', () => {
    const first = syncAlerts([], studio, d({ status: 'perlu_perhatian', audio: 'hening' }), 1000, newId)
    const again = syncAlerts(first, studio, d({ status: 'perlu_perhatian', audio: 'hening' }), 2000, newId)
    expect(again).toHaveLength(1)
  })

  it('menutup peringatan saat studio kembali normal', () => {
    const first = syncAlerts([], studio, d({ status: 'perlu_perhatian', audio: 'hening' }), 1000, newId)
    const r = syncAlerts(first, studio, d({ status: 'aktif' }), 3000, newId)
    expect(r[0].resolvedAt).toBe(3000)
  })

  it('beralih jenis: menutup yang lama dan membuka yang baru', () => {
    const first = syncAlerts([], studio, d({ status: 'perlu_perhatian', audio: 'hening' }), 1000, newId)
    const r = syncAlerts(first, studio, d({ status: 'tidak_terhubung', audio: 'tidak_tersedia' }), 2000, newId)
    expect(r).toHaveLength(2)
    expect(r[0].resolvedAt).toBe(2000)
    expect(r[1].kind).toBe('ember_putus')
  })

  it('peringatan studio lain tidak tersentuh', () => {
    const other = syncAlerts([], { id: 's2', name: 'Studio 2' }, d({ status: 'perlu_perhatian', audio: 'hening' }), 1000, newId)
    const r = syncAlerts(other, studio, d({ status: 'aktif' }), 2000, newId)
    expect(r[0].resolvedAt).toBeUndefined()
  })
})
