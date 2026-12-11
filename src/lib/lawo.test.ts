import { describe, expect, it } from 'vitest'
import { countByStatus, healthAlarms, newAlarms, parseHealth, parseStudios, portStatus, DEFAULT_HEALTH_LIMITS } from './lawo'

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

describe('countByStatus', () => {
  it('menghitung per status', () => {
    const r = parseStudios(
      studioJson([
        { name: 'A', status: 'aktif', since: 1000, level: -9 },
        { name: 'B', status: 'aktif', since: 1000, level: -9 },
        { name: 'C', status: 'tidak aktif', since: 1000, level: null },
      ]),
    )
    expect(countByStatus(r.rooms)).toEqual({ aktif: 2, tidak_aktif: 1, tidak_diketahui: 0 })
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
