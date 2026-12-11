import { describe, expect, it } from 'vitest'
import { dataAt, studioAt, type Recording } from './replay'

const START = 1_000_000 // detik epoch saat rekaman dibuat
const rec: Recording = {
  mulai: START,
  frames: [
    { t: 0, studio: { reason: '', threshold: -40, now: START, studios: [{ name: 'Pro 1', status: 'aktif', since: START - 10, level: -10 }] } },
    {
      t: 1,
      studio: { reason: '', threshold: -40, now: START + 1, studios: [{ name: 'Pro 1', status: 'aktif', since: START - 10, level: -12 }] },
      data: {
        raw: { system: { IN: { NV: '3110 kB of 3695 kB (84.2 %)', SC: '400 MB of 499 MB (80.2 %)' } }, peripherals: { MA: [{ NR: 1, TE: '33℃' }, { NR: 2, TE: '' }] } },
        state: { online: true, lastOk: START + 1 },
        started: START - 100,
      },
    },
    { t: 2, studio: { reason: '', threshold: -40, now: START + 2, studios: [{ name: 'Pro 1', status: 'aktif', since: START - 10, level: -14 }] } },
  ],
}
// panjang rekaman = t terakhir + 1 = 3 detik
const began = 5_000 * 1000 // ms

describe('studioAt', () => {
  it('memilih frame terakhir yang waktunya sudah lewat', () => {
    expect(studioAt(rec, began, began + 1500).studios[0].level).toBe(-12)
    expect(studioAt(rec, began, began + 2500).studios[0].level).toBe(-14)
  })
  it('mengulang rekaman dari awal setelah selesai', () => {
    expect(studioAt(rec, began, began + 3200).studios[0].level).toBe(-10)
  })
  it('menggeser cap waktu ke waktu sekarang dengan lama status tetap', () => {
    const now = began + 1500
    const out = studioAt(rec, began, now)
    expect(out.now).toBe(now / 1000)
    expect(out.now - out.studios[0].since).toBeCloseTo(11, 5) // frame t=1: since 11 dtk sebelum now rekaman
  })
  it('tidak mengubah rekaman asli', () => {
    studioAt(rec, began, began + 1500)
    expect(rec.frames[1].studio!.studios[0].since).toBe(START - 10)
  })
})

describe('dataAt', () => {
  it('memakai frame data terakhir dan menggeser started dan lastOk', () => {
    const now = began + 2000
    const out = dataAt(rec, began, now)
    const shift = now / 1000 - (START + 1)
    expect(out.started).toBeCloseTo(START - 100 + shift, 5)
    expect(out.state.lastOk).toBeCloseTo(START + 1 + shift, 5)
  })
  it('menyusun riwayat dari persentase dan suhu, dan membuang suhu kosong', () => {
    const out = dataAt(rec, began, began + 2000)
    expect(out.history).toHaveLength(1)
    expect(out.history[0].nv).toBe(84.2)
    expect(out.history[0].sc).toBe(80.2)
    expect(out.history[0].temps).toEqual({ '1': 33 })
  })
  it('sebelum frame data pertama tetap memberi data (frame data terdekat)', () => {
    expect(dataAt(rec, began, began + 100).raw).toBeDefined()
  })
})
