import { describe, expect, it } from 'vitest'
import { countByView, healthAlarms, newAlarms, parseHealth, parseStudios, portStatus, silenceAlarms, sortByUrgency, withView, DEFAULT_HEALTH_LIMITS } from './lawo'

const studioJson = (studios: unknown[], extra: Record<string, unknown> = {}) => ({
  reason: '',
  threshold: -40,
  now: 1000,
  studios,
  ...extra,
})

describe('parseStudios', () => {
  it('memetakan tiga status dan menghitung lama status dari jam server', () => {
    const r = parseStudios(
      studioJson([
        { name: 'Pro 1', status: 'aktif', since: 940, level: -12.5 },
        { name: 'Pro 2', status: 'tidak aktif', since: 700, level: null },
        { name: 'Pro 4', status: 'tidak diketahui', since: 990, level: null },
      ]),
    )
    expect(r.rooms.map((x) => x.status)).toEqual(['aktif', 'tidak_aktif', 'tidak_diketahui'])
    expect(r.rooms[0].id).toBe('pro-1')
    expect(r.rooms[0].elapsedMs).toBe(60_000)
    expect(r.rooms[1].elapsedMs).toBe(300_000)
    expect(r.threshold).toBe(-40)
  })

  it('status yang tidak dikenal dianggap tidak diketahui, bukan aktif', () => {
    const r = parseStudios(studioJson([{ name: 'Pro 3', status: 'rusak', since: 1000, level: -10 }]))
    expect(r.rooms[0].status).toBe('tidak_diketahui')
  })

  it('kiri dan kanan memakai level gabungan bila API belum memisahkannya', () => {
    const r = parseStudios(studioJson([{ name: 'Pro 1', status: 'aktif', since: 1000, level: -9 }]))
    expect(r.rooms[0].left).toBe(-9)
    expect(r.rooms[0].right).toBe(-9)
  })

  it('memakai nilai kiri dan kanan terpisah bila API menyediakannya', () => {
    const r = parseStudios(studioJson([{ name: 'Pro 1', status: 'aktif', since: 1000, level: -9, left: -8, right: -11 }]))
    expect(r.rooms[0].left).toBe(-8)
    expect(r.rooms[0].right).toBe(-11)
  })

  it('level bukan angka menjadi null', () => {
    const r = parseStudios(studioJson([{ name: 'Pro 1', status: 'aktif', since: 1000, level: 'x' }]))
    expect(r.rooms[0].left).toBeNull()
    expect(r.rooms[0].right).toBeNull()
  })

  it('respons rusak atau kosong menghasilkan daftar kosong tanpa melempar galat', () => {
    expect(parseStudios(null).rooms).toEqual([])
    expect(parseStudios({ studios: 'bukan-array' }).rooms).toEqual([])
  })

  it('membawa alasan dari server', () => {
    const r = parseStudios(studioJson([], { reason: 'VisTool tidak sedang di halaman PPM ON AIR' }))
    expect(r.reason).toBe('VisTool tidak sedang di halaman PPM ON AIR')
  })
})

describe('status empat tingkat (seperti build pertama)', () => {
  const room = (status: 'aktif' | 'tidak_aktif' | 'tidak_diketahui', elapsedS: number, name = 'Pro 1') => ({
    id: name.toLowerCase().replace(' ', '-'), name, status, elapsedMs: elapsedS * 1000, left: null, right: null,
  })
  const none = new Set<string>()
  const was = new Set(['pro-1'])

  it('aktif bila ada audio di atas ambang', () => {
    expect(withView([room('aktif', 5)], none, 10)[0].view).toBe('aktif')
  })
  it('siaga bila tidak ada audio dan studio belum pernah aktif sejak aplikasi dibuka', () => {
    expect(withView([room('tidak_aktif', 600)], none, 10)[0].view).toBe('siaga')
  })
  it('perlu perhatian bila tadinya aktif lalu hening sepanjang ambang durasi atau lebih', () => {
    expect(withView([room('tidak_aktif', 10)], was, 10)[0].view).toBe('perlu_perhatian')
    expect(withView([room('tidak_aktif', 300)], was, 10)[0].view).toBe('perlu_perhatian')
  })
  it('hening yang lebih singkat dari ambang masih dianggap aktif', () => {
    expect(withView([room('tidak_aktif', 9)], was, 10)[0].view).toBe('aktif')
  })
  it('tidak terhubung bila level tidak terbaca, bukan siaga atau hening', () => {
    expect(withView([room('tidak_diketahui', 5)], was, 10)[0].view).toBe('tidak_terhubung')
  })
  it('countByView menghitung keempat status', () => {
    const v = withView([room('aktif', 1, 'A'), room('tidak_aktif', 1, 'B'), room('tidak_diketahui', 1, 'C')], none, 10)
    expect(countByView(v)).toEqual({ aktif: 1, siaga: 1, perlu_perhatian: 0, tidak_terhubung: 1 })
  })
  it('silenceAlarms hanya untuk perlu perhatian dengan kunci tetap per ruangan', () => {
    const v = withView([room('tidak_aktif', 30), room('aktif', 1, 'Pro 2')], was, 10)
    const a = silenceAlarms(v)
    expect(a).toHaveLength(1)
    expect(a[0].key).toBe('hening-pro-1')
    expect(a[0].level).toBe('kritis')
    expect(a[0].text).toContain('Pro 1')
    expect(silenceAlarms(withView([room('tidak_aktif', 45)], was, 10))[0].key).toBe('hening-pro-1')
  })
})

describe('sortByUrgency', () => {
  const r = (name: string, status: 'aktif' | 'tidak_aktif' | 'tidak_diketahui', elapsedS: number) => ({
    id: name.toLowerCase().replace(' ', '-'), name, status, elapsedMs: elapsedS * 1000, left: null, right: null,
  })
  it('perlu perhatian di atas, lalu tidak terhubung, aktif, dan siaga', () => {
    const v = withView([r('A', 'tidak_aktif', 999), r('B', 'aktif', 1), r('C', 'tidak_diketahui', 1), r('D', 'tidak_aktif', 60)], new Set(['d']), 10)
    expect(sortByUrgency(v).map((x) => x.name)).toEqual(['D', 'C', 'B', 'A'])
  })
  it('urutan awal dipertahankan untuk status yang sama dan data asli tidak diubah', () => {
    const v = withView([r('Pro 4', 'aktif', 1), r('Pro 1', 'aktif', 1), r('Pro 2', 'aktif', 1)], new Set(), 10)
    const names = v.map((x) => x.name)
    expect(sortByUrgency(v).map((x) => x.name)).toEqual(['Pro 4', 'Pro 1', 'Pro 2'])
    expect(v.map((x) => x.name)).toEqual(names)
  })
})

const port = (over: Record<string, unknown> = {}) => ({ NR: 1, CO: 'yes', DE: 'yes', SF: 'yes', SI: 'yes', TE: '33℃', LO: 'Studio', ...over })

describe('portStatus', () => {
  it('normal bila dikonfigurasi, terdeteksi, SFP dan sinyal ada', () => {
    expect(portStatus(port(), DEFAULT_HEALTH_LIMITS).kind).toBe('normal')
  })
  it('gangguan menyebut apa yang hilang', () => {
    const s = portStatus(port({ SI: 'no' }), DEFAULT_HEALTH_LIMITS)
    expect(s.kind).toBe('gangguan')
    expect(s.reason).toContain('tidak ada sinyal')
  })
  it('tidak dipakai bila belum dikonfigurasi', () => {
    expect(portStatus(port({ CO: 'no', SI: 'no' }), DEFAULT_HEALTH_LIMITS).kind).toBe('tidak_dipakai')
  })
  it('suhu tinggi bila mencapai batas', () => {
    const s = portStatus(port({ TE: '61℃' }), DEFAULT_HEALTH_LIMITS)
    expect(s.kind).toBe('suhu_tinggi')
  })
})

const dataJson = (over: Record<string, unknown> = {}) => ({
  raw: {
    system: { IN: { SD: '11.12.2026', ST: '11:38:19', NV: 'Free NVRAM (84.2 %)', SC: 'Free SD (80.2 %)', TT: 'PoCo' } },
    peripherals: { MA: [port(), port({ NR: 2, SI: 'no' }), { NR: 3 }] },
    tcp: { NC: [], NL: [{}], NR: [{}, {}] },
    ravenna: { PT: {} },
    sources: { SO: [] },
  },
  state: { online: true, login: 'ok', stale: [], lastOk: 1000 },
  ok: 10,
  fail: 1,
  started: 900,
  history: [{ t: 990, temps: { '1': 33, '2': 31 } }],
  ...over,
})

describe('parseHealth', () => {
  it('membaca penyimpanan, port, jaringan dan riwayat suhu', () => {
    const h = parseHealth(dataJson(), DEFAULT_HEALTH_LIMITS)
    expect(h.online).toBe(true)
    expect(h.nvramFreePct).toBe(84.2)
    expect(h.sdFreePct).toBe(80.2)
    expect(h.ports.map((p) => p.nr)).toEqual([1, 2])
    expect(h.network).toEqual({ configured: 0, outgoing: 1, incoming: 2 })
    expect(h.history[0].temps['1']).toBe(33)
    expect(h.lastOkMs).toBe(1_000_000)
  })

  it('respons rusak menghasilkan keadaan offline', () => {
    const h = parseHealth(null, DEFAULT_HEALTH_LIMITS)
    expect(h.online).toBe(false)
    expect(h.ports).toEqual([])
  })
})

describe('healthAlarms', () => {
  it('kritis bila PoCo tidak terhubung', () => {
    const h = parseHealth(dataJson({ state: { online: false, login: 'ok', stale: [], lastOk: 1000 } }), DEFAULT_HEALTH_LIMITS)
    expect(healthAlarms(h, DEFAULT_HEALTH_LIMITS)[0].level).toBe('kritis')
  })
  it('kritis untuk port yang dikonfigurasi tetapi sinyalnya hilang', () => {
    const a = healthAlarms(parseHealth(dataJson(), DEFAULT_HEALTH_LIMITS), DEFAULT_HEALTH_LIMITS)
    expect(a.some((x) => x.level === 'kritis' && x.text.includes('MADI 2'))).toBe(true)
  })
  it('peringatan bila ruang NVRAM di bawah batas', () => {
    const d = dataJson()
    d.raw.system.IN.NV = 'Free NVRAM (9.0 %)'
    const a = healthAlarms(parseHealth(d, DEFAULT_HEALTH_LIMITS), DEFAULT_HEALTH_LIMITS)
    expect(a.some((x) => x.level === 'peringatan' && x.text.includes('NVRAM'))).toBe(true)
  })
  it('login ditolak dijelaskan dengan jelas', () => {
    const h = parseHealth(dataJson({ state: { online: false, login: 'ditolak', stale: [], lastOk: null } }), DEFAULT_HEALTH_LIMITS)
    expect(healthAlarms(h, DEFAULT_HEALTH_LIMITS)[0].text).toMatch(/login/i)
  })
})

describe('newAlarms', () => {
  const alarmsOf = (nv: string) => {
    const d = dataJson()
    d.raw.system.IN.NV = nv
    return healthAlarms(parseHealth(d, DEFAULT_HEALTH_LIMITS), DEFAULT_HEALTH_LIMITS)
  }
  it('semua alarm baru bila belum ada yang pernah muncul', () => {
    const a = alarmsOf('Free NVRAM (9.0 %)')
    expect(newAlarms(new Set(), a)).toHaveLength(a.length)
  })
  it('alarm yang sudah tampil tidak muncul lagi walau angkanya berubah', () => {
    const first = alarmsOf('Free NVRAM (9.0 %)')
    const seen = new Set(first.map((x) => x.key))
    expect(newAlarms(seen, alarmsOf('Free NVRAM (8.5 %)'))).toEqual([])
  })
  it('port berbeda punya alarm berbeda', () => {
    const keys = alarmsOf('Free NVRAM (50 %)').filter((x) => x.text.startsWith('MADI')).map((x) => x.key)
    expect(new Set(keys).size).toBe(keys.length)
  })
  it('alarm muncul lagi bila sempat hilang lalu kambuh', () => {
    const a = alarmsOf('Free NVRAM (9.0 %)')
    const afterClear = new Set(alarmsOf('Free NVRAM (50 %)').map((x) => x.key))
    const recurred = newAlarms(afterClear, a)
    expect(recurred.some((x) => x.text.includes('NVRAM'))).toBe(true)
  })
})

describe('teks alarm hening', () => {
  it('menyebut studio terputus dan lamanya tanpa suara', () => {
    const [a] = silenceAlarms([{ id: 'pro-1', name: 'Pro 1', status: 'tidak_aktif', elapsedMs: 15_000, left: null, right: null, view: 'perlu_perhatian' }])
    expect(a.text).toBe('Pro 1: terputus, tidak ada suara selama 15 dtk padahal sebelumnya bersuara')
  })
})
