// Data contoh KARANGAN untuk halaman PANTAUAN dan perangkat. Bentuknya mengikuti kontrak data yang diharapkan tampilan,
// bukan salinan konfigurasi RRI: nama jalur, rute, dan alamat sengaja dibuat umum.
import type { StudioJson } from '../lib/replay'
import { applyAlarms, type Skenario } from '../lib/skenario'
import type { RoomView } from '../lib/lawo'
import type { StatusEvent } from '../lib/riwayat'

const STUDIOS = ['Pro 1', 'Pro 2', 'Pro 4']
const r1 = (x: number) => Math.round(x * 10) / 10
const wave = (nowMs: number, period: number, phase = 0) => Math.sin(nowMs / 1000 / period + phase)

interface MeterJson {
  page: 'PPM ON AIR' | 'PPM TX'
  name: string
  studio?: string
  left: number | null
  right: number | null
  loudness: number | null
}

const pair = (level: number | null, nowMs: number, phase: number, lufsOffset: number) =>
  level === null
    ? { left: null, right: null, loudness: null }
    : { left: r1(level + 0.2 * wave(nowMs, 1.3, phase)), right: r1(level + 0.2 * wave(nowMs, 1.7, phase + 1)), loudness: r1(level + lufsOffset + 0.1 * wave(nowMs, 9, phase)) }

export function pantauanAt(studio: StudioJson, nowMs: number, skenario: Skenario): unknown {
  // Jendela VisTool tidak terbaca: tidak ada meter, rute, maupun alarm
  if (skenario === 'buta') return { meters: [], routes: [], alarms: [] }
  const levelOf = (name: string) => studio.studios.find((s) => s.name === name)?.level ?? null
  const meters: MeterJson[] = []

  STUDIOS.forEach((s, i) => {
    meters.push({ page: 'PPM ON AIR', name: `${s} PGM 1`, studio: s, ...pair(levelOf(s), nowMs, i, -4.7) })
    const aux = levelOf(s)
    meters.push({ page: 'PPM ON AIR', name: `${s} Aux 3`, studio: s, ...pair(aux === null ? null : aux - 0.1, nowMs, i + 3, -4.7) })
  })

  // Jalur masukan lain; tiga di antaranya sengaja hening agar tampilan "tidak ada audio" terlihat
  const tx = (name: string, level: number | null, phase: number, off = -6): MeterJson => ({ page: 'PPM TX', name, ...pair(level, nowMs, phase, off) })
  const chain = (name: string, studioName: string, phase: number, drop: number) => {
    const l = levelOf(studioName)
    return tx(name, l === null ? null : l - drop, phase, -4.8)
  }
  meters.push(
    tx('DVB 1', null, 0),
    tx('Codec 1', null, 0),
    tx('Pro 3', -14 + 1.2 * wave(nowMs, 7, 1), 1, -7.3),
    tx('Studio DAB', -14.8 + 1.5 * wave(nowMs, 8, 2), 2, -3.3),
    tx('Relay A', null, 0),
    tx('Relay B', -13.5 + 1 * wave(nowMs, 6, 3), 3, -11),
    chain('Codec Pro 1 > Tx Utama', 'Pro 1', 4, 0.1),
    chain('Codec Pro 2 > Tx Utama', 'Pro 2', 5, 0.1),
    chain('Codec Pro 4 > Tx Utama', 'Pro 4', 6, 0.1),
    chain('Tx DAB+ Pro 1', 'Pro 1', 7, 0.1),
    chain('Tx DAB+ Pro 2', 'Pro 2', 8, 0.1),
    tx('Tx DAB+ Pro 3', -14 + 1.2 * wave(nowMs, 7, 1.1), 9, -7.5),
    chain('Tx DAB+ Pro 4', 'Pro 4', 10, 0.1),
    tx('Tx DAB+ Jazz', -14.7 + 0.8 * wave(nowMs, 5, 4), 11, -4),
    chain('Codec Pro 1 > Satelit', 'Pro 1', 12, 0.1),
    chain('Codec Pro 2 > Satelit', 'Pro 2', 13, 0.1),
    chain('Codec Pro 4 > Satelit', 'Pro 4', 14, 0.1),
  )

  const routes: { destination: string; source: string | null; studio: string | null }[] = []
  for (const s of STUDIOS) {
    const pgm = `${s} PGM 1`
    routes.push(
      { destination: `Pemancar utama ${s}`, source: pgm, studio: s },
      { destination: `Pemancar cadangan ${s}`, source: pgm, studio: s },
      { destination: `DAB+ ${s}`, source: pgm, studio: s },
      { destination: `Satelit ${s}`, source: s === 'Pro 2' ? null : pgm, studio: s },
      { destination: `Rekaman ${s}`, source: pgm, studio: s },
      { destination: `Streaming ${s}`, source: pgm, studio: s },
    )
  }
  routes.push(
    { destination: 'DAB+ Pro 3', source: 'Pro 3', studio: 'Pro 3' },
    { destination: 'Kanal Jazz', source: 'Studio DAB', studio: null },
    { destination: 'Codec 2', source: 'Pro 1 PGM 1', studio: null },
    { destination: 'Relay A keluar', source: null, studio: null },
    { destination: 'Relay B keluar', source: 'Relay B', studio: null },
    { destination: 'Cadangan', source: 'Pro 3', studio: null },
    { destination: 'Pemancar utama Pro 3', source: 'Pro 3', studio: 'Pro 3' },
    { destination: 'Rekaman Pro 3', source: 'Pro 3', studio: 'Pro 3' },
  )

  const alarms = applyAlarms(
    skenario,
    ['PSU 1', 'PSU 2', 'Suhu', 'Kipas depan', 'Kipas belakang', 'Slot kartu depan', 'Slot kartu belakang'].map((name) => ({ name, ok: true as boolean | null })),
  )

  return { meters, routes, alarms }
}

export function perangkatAt(nowMs: number): unknown {
  const fan = (base: number, p: number) => Math.round(base + 25 * wave(nowMs, 11, p))
  return {
    tegangan: { utama: r1(11.6 + 0.05 * wave(nowMs, 13)) , cadangan: r1(12.1 + 0.03 * wave(nowMs, 17)) },
    suhu: { fpga: 65, board: 43, kipas: 45, dcdc: 66 },
    kipas: [fan(1650, 0), fan(1640, 1), fan(1790, 2), fan(1790, 3)],
    kartu: [
      { slot: 'Slot 2', nama: 'Line In', suhu: 41, firmware: '1.47' },
      { slot: 'Slot 3', nama: 'Line Out', suhu: 41, firmware: '1.48' },
      { slot: 'Slot 4', nama: 'Line Out', suhu: 41, firmware: '1.48' },
      { slot: 'Slot 6', nama: 'AES3 SRC In/Out', suhu: 41, firmware: '1.47' },
      { slot: 'Slot 8', nama: 'DANTE SRC I/O', suhu: 49, firmware: '1.48' },
    ],
    clock: {
      frekuensi: '48 kHz',
      sumber: [
        { nama: 'PTP', aktif: true, terdeteksi: false, dipakai: false },
        { nama: 'MADI', aktif: false, terdeteksi: true, dipakai: false },
        { nama: 'WordClock', aktif: false, terdeteksi: false, dipakai: false },
        { nama: 'Internal', aktif: true, terdeteksi: true, dipakai: true },
      ],
    },
    jaringan: [
      { port: 'D0', alamat: '192.0.2.10', tersambung: true, kecepatan: '1 Gb/s' },
      { port: 'D1', alamat: '192.0.2.11', tersambung: false, kecepatan: '' },
      { port: 'R0', alamat: '192.0.2.20', tersambung: false, kecepatan: '' },
      { port: 'R1', alamat: '192.0.2.21', tersambung: false, kecepatan: '' },
    ],
  }
}

/** Riwayat contoh: satu malam dengan studio tutup siaran, gangguan baca, lalu siaran pagi. */
export function seedHistory(nowMs: number): StatusEvent[] {
  const WIB = 7 * 3600_000
  const today = Math.floor((nowMs + WIB) / 86_400_000) * 86_400_000 - WIB
  const at = (dayOffset: number, h: number, m: number, s = 0) => today + dayOffset * 86_400_000 + ((h * 60 + m) * 60 + s) * 1000
  const all = (tMs: number, status: RoomView) => STUDIOS.map((studio) => ({ tMs, studio, status }))
  // Satu malam: studio tutup siaran (Terputus), kembali Belum ada suara, dua kali gangguan baca (Tidak terbaca), lalu siaran pagi
  return [
    { tMs: at(-1, 23, 58, 10), studio: 'Pro 4', status: 'perlu_perhatian' as const },
    { tMs: at(-1, 23, 59, 2), studio: 'Pro 1', status: 'perlu_perhatian' as const },
    { tMs: at(0, 0, 4, 41), studio: 'Pro 2', status: 'perlu_perhatian' as const },
    ...all(at(0, 0, 30, 0), 'siaga'),
    ...all(at(0, 1, 48, 36), 'tidak_terhubung'),
    ...all(at(0, 1, 49, 10), 'siaga'),
    ...all(at(0, 4, 15, 58), 'tidak_terhubung'),
    ...all(at(0, 4, 16, 20), 'siaga'),
    { tMs: at(0, 4, 33, 17), studio: 'Pro 2', status: 'aktif' as const },
    { tMs: at(0, 4, 44, 8), studio: 'Pro 4', status: 'aktif' as const },
    { tMs: at(0, 4, 46, 59), studio: 'Pro 1', status: 'aktif' as const },
    { tMs: at(0, 6, 8, 15), studio: 'Pro 1', status: 'perlu_perhatian' as const },
    { tMs: at(0, 6, 8, 40), studio: 'Pro 1', status: 'aktif' as const },
  ].filter((e) => e.tMs <= nowMs)
}
