import { describe, expect, it } from 'vitest'
import { parsePerangkat } from './perangkat'

describe('parsePerangkat', () => {
  it('membaca tegangan, suhu, kipas, kartu, clock, dan jaringan', () => {
    const p = parsePerangkat({
      tegangan: { utama: 11.64, cadangan: 12.06 },
      suhu: { fpga: 65, board: 43, kipas: 45, dcdc: 67 },
      kipas: [1642, 1630],
      kartu: [{ slot: 'Slot 2', nama: 'Line In', suhu: 41, firmware: '1.47' }],
      clock: { frekuensi: '48 kHz', sumber: [{ nama: 'Internal', aktif: true, terdeteksi: true, dipakai: true }] },
      jaringan: [{ port: 'D0', alamat: '192.0.2.10', tersambung: true, kecepatan: '1 Gb/s' }],
    })!
    expect(p.voltages).toEqual([{ label: 'Tegangan input utama', volt: 11.64 }, { label: 'Tegangan input cadangan', volt: 12.06 }])
    expect(p.temps.map((t) => t.label)).toEqual(['Suhu chip FPGA', 'Suhu board', 'Suhu kipas', 'Suhu DC/DC'])
    expect(p.fans).toEqual([{ label: 'Kipas 1', rpm: 1642 }, { label: 'Kipas 2', rpm: 1630 }])
    expect(p.cards[0]).toEqual({ slot: 'Slot 2', name: 'Line In', tempC: 41, firmware: '1.47' })
    expect(p.clock).toEqual({ rate: '48 kHz', sources: [{ name: 'Internal', enabled: true, detected: true, active: true }] })
    expect(p.network[0]).toEqual({ port: 'D0', address: '192.0.2.10', up: true, speed: '1 Gb/s' })
  })

  it('mengembalikan null bila bukan objek dan membuang isian rusak', () => {
    expect(parsePerangkat(null)).toBeNull()
    expect(parsePerangkat('x')).toBeNull()
    const p = parsePerangkat({ suhu: { fpga: 'panas' }, kipas: [1600, 'x', null], kartu: [{ nama: 'tanpa slot' }] })!
    expect(p.temps).toEqual([])
    expect(p.fans).toEqual([{ label: 'Kipas 1', rpm: 1600 }])
    expect(p.cards).toEqual([])
    expect(p.clock).toBeNull()
  })
})
