import { describe, expect, it } from 'vitest'
import { pcAlarmAlerts, busesOf, filterRoutes, hasAudio, lineGroup, overallStatus, parsePantauan, splitLines, summarizeRoutes, groupRoutes, type Meter, type RouteRow } from './pantauan'
import type { ViewRoom } from './lawo'

const meter = (over: Partial<Meter>): Meter => ({ name: 'M', page: 'transmisi', studioId: null, left: -10, right: -10, loudness: -14, ...over })
const room = (over: Partial<ViewRoom>): ViewRoom => ({ id: 'pro-1', name: 'Pro 1', status: 'aktif', elapsedMs: 0, left: -10, right: -10, view: 'aktif', ...over })

describe('parsePantauan', () => {
  it('membaca meter, rute, dan alarm', () => {
    const p = parsePantauan({
      meters: [
        { page: 'PPM ON AIR', name: 'Pro 1 PGM 1', studio: 'Pro 1', left: -3.6, right: -3.4, loudness: -14 },
        { page: 'PPM TX', name: 'Tx DAB+ Pro 1', left: -3.7, right: -3.4, loudness: -14.2 },
      ],
      routes: [{ destination: 'Tx Pro 1', source: 'Pro 1 PGM 1', studio: 'Pro 1' }, { destination: 'Lain', source: null, studio: null }],
      alarms: [{ name: 'PSU 1', ok: true }, { name: 'PSU 2', ok: null }],
    })
    expect(p.meters[0]).toMatchObject({ page: 'studio', studioId: 'pro-1', left: -3.6 })
    expect(p.meters[1]).toMatchObject({ page: 'transmisi', studioId: null })
    expect(p.routes[0].group).toBe('Pro 1')
    expect(p.routes[1]).toMatchObject({ source: null, group: 'Lainnya' })
    expect(p.alarms[1].ok).toBeNull()
  })

  it('tahan terhadap respons rusak', () => {
    for (const bad of [null, 5, 'x', [], {}, { meters: 'x', routes: 3, alarms: {} }]) {
      expect(parsePantauan(bad)).toEqual({ meters: [], routes: [], alarms: [] })
    }
    const p = parsePantauan({ meters: [{ name: 'tanpa halaman' }, { page: 'PPM TX', name: 'A', left: 'x', right: NaN }], alarms: [{ ok: true }] })
    expect(p.meters).toHaveLength(1)
    expect(p.meters[0]).toMatchObject({ left: null, right: null, loudness: null })
    expect(p.alarms).toHaveLength(0)
  })
})

describe('meter jalur', () => {
  it('hasAudio memakai ambang -40 dB pada kanal terkeras', () => {
    expect(hasAudio(meter({ left: -50, right: -30 }))).toBe(true)
    expect(hasAudio(meter({ left: -50, right: -45 }))).toBe(false)
    expect(hasAudio(meter({ left: null, right: null }))).toBe(false)
  })

  it('splitLines memisahkan jalur bersuara dan hening, hanya halaman transmisi', () => {
    const { audio, quiet } = splitLines([
      meter({ name: 'A' }),
      meter({ name: 'B', left: null, right: null }),
      meter({ name: 'bus', page: 'studio', studioId: 'pro-1' }),
    ])
    expect(audio.map((m) => m.name)).toEqual(['A'])
    expect(quiet.map((m) => m.name)).toEqual(['B'])
  })

  it('busesOf mengambil bus milik satu studio', () => {
    const ms = [meter({ name: 'Pro 1 PGM 1', page: 'studio', studioId: 'pro-1' }), meter({ name: 'Pro 2 PGM 1', page: 'studio', studioId: 'pro-2' })]
    expect(busesOf(ms, 'pro-1').map((m) => m.name)).toEqual(['Pro 1 PGM 1'])
    expect(busesOf(ms, 'tidak-ada')).toEqual([])
  })

  it('lineGroup mengelompokkan jalur menurut namanya', () => {
    expect(lineGroup('Tx DAB+ Pro 1')).toBe('DAB+')
    expect(lineGroup('Codec Pro 1 > Tx Utama')).toBe('Ke pemancar')
    expect(lineGroup('Codec Pro 1 > Satelit')).toBe('Satelit')
    expect(lineGroup('Pro 3')).toBe('Sumber lain')
  })
})

describe('rute', () => {
  const routes = [
    { destination: 'Tx Pro 1', source: 'Pro 1 PGM 1', group: 'Pro 1' },
    { destination: 'Satelit Pro 2', source: null, group: 'Pro 2' },
    { destination: 'Log Pro 2', source: 'Pro 2 PGM 1', group: 'Pro 2' },
    { destination: 'Spare', source: 'Pro 3 L', group: 'Lainnya' },
  ]

  it('summarizeRoutes menghitung total, sumber tak dikenal, dan per kelompok', () => {
    const s = summarizeRoutes(routes)
    expect(s.total).toBe(4)
    expect(s.unknown).toBe(1)
    expect(s.groups).toEqual([{ group: 'Pro 1', count: 1 }, { group: 'Pro 2', count: 2 }, { group: 'Lainnya', count: 1 }])
  })

  it('filterRoutes mencari di tujuan, sumber, dan kelompok tanpa membedakan huruf', () => {
    expect(filterRoutes(routes, 'LOG').map((r) => r.destination)).toEqual(['Log Pro 2'])
    expect(filterRoutes(routes, 'pgm 1').map((r) => r.destination)).toEqual(['Tx Pro 1', 'Log Pro 2'])
    expect(filterRoutes(routes, '  ')).toHaveLength(4)
  })

  it('filterRoutes menaruh sumber tak dikenal paling atas', () => {
    expect(filterRoutes(routes, '')[0].destination).toBe('Satelit Pro 2')
  })
})

describe('overallStatus', () => {
  const base = { rooms: [room({})], pcAlarms: [{ name: 'PSU 1', ok: true }], deviceAlarms: [], connection: 'tersambung' as const }

  it('aman bila ada studio aktif dan tidak ada masalah', () => {
    expect(overallStatus(base)).toMatchObject({ level: 'aman', title: 'Siaran aman', reasons: [] })
  })

  it('menunggu sebelum ada data pertama', () => {
    expect(overallStatus({ ...base, rooms: null }).level).toBe('menunggu')
  })

  it('siaga bila tidak ada studio yang aktif dan tidak ada masalah', () => {
    expect(overallStatus({ ...base, rooms: [room({ view: 'siaga' })] })).toMatchObject({ level: 'siaga', title: 'Belum ada suara di semua studio' })
  })

  it('masalah bila studio perlu perhatian, alarm Power Core gagal, atau alarm perangkat kritis', () => {
    const a = overallStatus({ ...base, rooms: [room({ view: 'perlu_perhatian', name: 'Pro 2' })] })
    expect(a).toMatchObject({ level: 'masalah', title: 'Ada masalah' })
    expect(a.reasons).toContain('Pro 2: terputus, tidak ada suara')
    const b = overallStatus({ ...base, pcAlarms: [{ name: 'PSU 2', ok: false }] })
    expect(b.level).toBe('masalah')
    expect(b.reasons).toContain('Alarm Power Core: PSU 2')
    const c = overallStatus({ ...base, deviceAlarms: [{ key: 'madi-1', level: 'kritis', text: 'MADI 1: tidak ada sinyal' }] })
    expect(c.reasons).toContain('MADI 1: tidak ada sinyal')
  })

  it('perhatian bila studio tidak terhubung, alarm tidak pasti, atau peringatan perangkat', () => {
    expect(overallStatus({ ...base, rooms: [room({ view: 'tidak_terhubung', name: 'Pro 4' })] })).toMatchObject({ level: 'perhatian', title: 'Perlu diperhatikan' })
    expect(overallStatus({ ...base, pcAlarms: [{ name: 'Kipas', ok: null }] }).level).toBe('perhatian')
    expect(overallStatus({ ...base, deviceAlarms: [{ key: 'nvram', level: 'peringatan', text: 'NVRAM hampir penuh' }] }).level).toBe('perhatian')
  })

  it('masalah mengalahkan perhatian dan alasan masalah tampil lebih dulu', () => {
    const o = overallStatus({
      ...base,
      rooms: [room({ view: 'tidak_terhubung', name: 'Pro 4' }), room({ view: 'perlu_perhatian', name: 'Pro 2' })],
    })
    expect(o.level).toBe('masalah')
    expect(o.reasons[0]).toBe('Pro 2: terputus, tidak ada suara')
  })

  it('data usang mengalahkan semuanya karena angka tidak bisa dipercaya', () => {
    const o = overallStatus({ ...base, connection: 'usang', rooms: [room({ view: 'perlu_perhatian' })] })
    expect(o).toMatchObject({ level: 'usang', title: 'Data usang' })
  })

  it('menyambung ulang tidak mengubah status', () => {
    expect(overallStatus({ ...base, connection: 'menyambung' }).level).toBe('aman')
  })
})

describe('pcAlarmAlerts', () => {
  it('hanya alarm yang gagal menjadi peringatan kritis dengan kunci tetap', () => {
    const out = pcAlarmAlerts([{ name: 'PSU 2', ok: false }, { name: 'Suhu', ok: true }, { name: 'Kipas depan', ok: null }])
    expect(out).toEqual([{ key: 'pc-psu-2', level: 'kritis', text: 'Alarm Power Core: PSU 2' }])
  })
})

describe('groupRoutes', () => {
  const r = (destination: string, group: string, source: string | null = 'S'): RouteRow => ({ destination, source, group })
  it('mengurutkan kelompok Pro 1, 2, 3, 4, Lainnya dan memasukkan kelompok asing ke Lainnya', () => {
    const g = groupRoutes([r('a', 'Pro 4'), r('b', 'Lainnya'), r('c', 'Pro 1'), r('d', 'Studio X'), r('e', 'Pro 3')])
    expect(g.map((x) => x.name)).toEqual(['Pro 1', 'Pro 3', 'Pro 4', 'Lainnya'])
    expect(g[3].rows.map((x) => x.destination)).toEqual(['b', 'd'])
  })
  it('menaruh sumber tidak dikenali paling atas di tiap kelompok dan menghitungnya', () => {
    const g = groupRoutes([r('a', 'Pro 1'), r('b', 'Pro 1', null)])
    expect(g[0].rows.map((x) => x.destination)).toEqual(['b', 'a'])
    expect(g[0].unknown).toBe(1)
  })
  it('tidak menampilkan kelompok kosong', () => {
    expect(groupRoutes([])).toEqual([])
  })
})
