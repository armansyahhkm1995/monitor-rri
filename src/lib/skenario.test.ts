import { describe, expect, it } from 'vitest'
import { applyAlarms, applyStudio, isDown, parseSkenario } from './skenario'
import type { StudioJson } from './replay'

const BEGAN = 1_000_000 * 1000
const feed = (): StudioJson => ({
  reason: '',
  threshold: -40,
  now: 5000,
  studios: [
    { name: 'Pro 1', status: 'aktif', since: 4900, level: -9 },
    { name: 'Pro 2', status: 'aktif', since: 4900, level: -12 },
  ],
})

describe('parseSkenario', () => {
  it('membaca ?skenario= dan memakai normal bila tidak dikenal', () => {
    expect(parseSkenario('?skenario=hening')).toBe('hening')
    expect(parseSkenario('?x=1&skenario=putus')).toBe('putus')
    expect(parseSkenario('?skenario=ngawur')).toBe('normal')
    expect(parseSkenario('')).toBe('normal')
  })
})

describe('applyStudio', () => {
  it('normal tidak mengubah apa pun', () => {
    expect(applyStudio('normal', feed(), BEGAN, BEGAN + 60_000)).toEqual(feed())
  })

  it('hening: Pro 2 diam sesudah 20 detik, status berubah di cap waktu itu', () => {
    const before = applyStudio('hening', feed(), BEGAN, BEGAN + 19_000)
    expect(before.studios[1].status).toBe('aktif')
    const now = BEGAN + 30_000
    const after = applyStudio('hening', { ...feed(), now: now / 1000 }, BEGAN, now)
    expect(after.studios[1]).toMatchObject({ status: 'tidak aktif', level: null, since: (BEGAN + 20_000) / 1000 })
    expect(after.studios[0].status).toBe('aktif')
  })

  it('buta: semua studio tidak diketahui dan diberi alasan', () => {
    const o = applyStudio('buta', feed(), BEGAN, BEGAN + 1000)
    expect(o.studios.every((s) => s.status === 'tidak diketahui' && s.level === null)).toBe(true)
    expect(o.reason).not.toBe('')
  })

  it('malam: semua studio tidak aktif', () => {
    const o = applyStudio('malam', feed(), BEGAN, BEGAN + 1000)
    expect(o.studios.every((s) => s.status === 'tidak aktif' && s.level === null)).toBe(true)
  })
})

describe('applyAlarms', () => {
  const alarms = [{ name: 'PSU 1', ok: true }, { name: 'PSU 2', ok: true }]
  it('alarm: PSU 2 gagal', () => {
    expect(applyAlarms('alarm', alarms)).toEqual([{ name: 'PSU 1', ok: true }, { name: 'PSU 2', ok: false }])
  })
  it('skenario lain membiarkan alarm', () => {
    expect(applyAlarms('normal', alarms)).toEqual(alarms)
  })
})

describe('isDown', () => {
  it('putus: kiriman berhenti sesudah 20 detik', () => {
    expect(isDown('putus', BEGAN, BEGAN + 19_000)).toBe(false)
    expect(isDown('putus', BEGAN, BEGAN + 20_000)).toBe(true)
    expect(isDown('normal', BEGAN, BEGAN + 99_000)).toBe(false)
  })
})
