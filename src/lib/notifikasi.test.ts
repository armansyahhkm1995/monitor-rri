import { describe, expect, it } from 'vitest'
import {
  addRecipient,
  buildMessage,
  formatPhone,
  DEFAULT_CONFIG,
  JENIS_GANGGUAN,
  MAX_RECIPIENTS,
  normalizePhone,
  parseConfig,
  recipientsFor,
  removeRecipient,
  shouldSend,
  updateRecipient,
  validTime,
  type Config,
} from './notifikasi'

const base: Config = { ...DEFAULT_CONFIG, recipients: [] }
const orang = (name: string, phone: string) => ({ name, kind: 'orang' as const, phone })

describe('normalizePhone', () => {
  it('menyeragamkan 08…, +62…, dan 62… menjadi 62…', () => {
    expect(normalizePhone('0812 3456 7890')).toBe('6281234567890')
    expect(normalizePhone('+62 812-3456-7890')).toBe('6281234567890')
    expect(normalizePhone('6281234567890')).toBe('6281234567890')
  })
  it('menolak yang bukan nomor Indonesia atau terlalu pendek', () => {
    expect(normalizePhone('abc')).toBeNull()
    expect(normalizePhone('0812')).toBeNull()
    expect(normalizePhone('+1 555 123 4567')).toBeNull()
  })
})

describe('addRecipient', () => {
  it('menambah orang dengan nomor ternormalisasi, aktif, dan semua jenis gangguan', () => {
    const r = addRecipient(base, orang('Budi', '081234567890'))
    expect(r.ok).toBe(true)
    if (r.ok) {
      const p = r.config.recipients[0]
      expect(p.phone).toBe('6281234567890')
      expect(p.active).toBe(true)
      expect(p.types).toEqual(JENIS_GANGGUAN.map((j) => j.id))
      expect(p.laporanPagi).toBe(true)
    }
  })
  it('menolak nama kosong, nomor tidak valid, dan nomor ganda', () => {
    expect(addRecipient(base, orang(' ', '081234567890'))).toEqual({ ok: false, error: 'Nama wajib diisi.' })
    expect(addRecipient(base, orang('Budi', '12'))).toEqual({ ok: false, error: 'Nomor tidak valid. Contoh: 08123456789 atau +628123456789.' })
    const once = addRecipient(base, orang('Budi', '081234567890'))
    if (!once.ok) throw new Error('harus berhasil')
    expect(addRecipient(once.config, orang('Sari', '+6281234567890'))).toEqual({ ok: false, error: 'Nomor ini sudah terdaftar sebagai Budi.' })
  })
  it('grup tidak butuh nomor tetapi namanya tidak boleh ganda', () => {
    const once = addRecipient(base, { name: 'Jual Beli HSR', kind: 'grup' })
    if (!once.ok) throw new Error('harus berhasil')
    expect(addRecipient(once.config, { name: 'jual beli hsr', kind: 'grup' })).toEqual({ ok: false, error: 'Grup dengan nama ini sudah terdaftar.' })
  })
  it(`menolak penerima ke-${MAX_RECIPIENTS + 1}`, () => {
    let c = base
    for (let i = 0; i < MAX_RECIPIENTS; i++) {
      const r = addRecipient(c, { name: `G${i}`, kind: 'grup' })
      if (!r.ok) throw new Error('harus berhasil')
      c = r.config
    }
    expect(addRecipient(c, { name: 'Lebih', kind: 'grup' })).toEqual({ ok: false, error: `Penerima sudah mencapai batas ${MAX_RECIPIENTS}.` })
  })
})

describe('updateRecipient dan removeRecipient', () => {
  const withOne = (() => {
    const r = addRecipient(base, orang('Budi', '081234567890'))
    if (!r.ok) throw new Error('harus berhasil')
    return r.config
  })()
  const id = withOne.recipients[0].id
  it('mengubah jenis gangguan, jeda, dan laporan pagi per penerima', () => {
    const c = updateRecipient(withOne, id, { types: ['madi'], active: false, laporanPagi: false })
    expect(c.recipients[0]).toMatchObject({ types: ['madi'], active: false, laporanPagi: false })
  })
  it('membuang jenis gangguan yang tidak dikenal', () => {
    const c = updateRecipient(withOne, id, { types: ['madi', 'ngawur' as never] })
    expect(c.recipients[0].types).toEqual(['madi'])
  })
  it('menghapus penerima', () => {
    expect(removeRecipient(withOne, id).recipients).toEqual([])
  })
})

describe('recipientsFor', () => {
  it('hanya penerima aktif yang berlangganan jenis itu', () => {
    let c = base
    for (const [n, p] of [['A', '081111111111'], ['B', '082222222222'], ['C', '083333333333']]) {
      const r = addRecipient(c, orang(n, p))
      if (!r.ok) throw new Error('harus berhasil')
      c = r.config
    }
    const [a, b, d] = c.recipients
    c = updateRecipient(c, a.id, { types: ['madi'] })
    c = updateRecipient(c, b.id, { types: ['madi'], active: false })
    c = updateRecipient(c, d.id, { types: ['pc-alarm'] })
    expect(recipientsFor(c, 'madi').map((r) => r.name)).toEqual(['A'])
  })
})

describe('shouldSend', () => {
  it('menahan gangguan yang sama selama jeda, lalu mengizinkan lagi', () => {
    expect(shouldSend(null, 1_000, 10)).toBe(true)
    expect(shouldSend(0, 9 * 60_000, 10)).toBe(false)
    expect(shouldSend(0, 10 * 60_000, 10)).toBe(true)
  })
})

describe('validTime', () => {
  it('menerima HH:MM 24 jam saja', () => {
    expect(validTime('08:00')).toBe(true)
    expect(validTime('23:59')).toBe(true)
    expect(validTime('24:00')).toBe(false)
    expect(validTime('8:00')).toBe(false)
  })
})

describe('buildMessage', () => {
  it('pesan gangguan memuat tanda, jenis, detail, dan waktu; pemulihan memuat durasi', () => {
    const g = buildMessage('gangguan', { jenis: 'madi', detail: 'MADI 3 (Studio 2): tidak ada sinyal', waktu: '14:57' })
    expect(g).toContain('GANGGUAN')
    expect(g).toContain('Gangguan MADI')
    expect(g).toContain('MADI 3 (Studio 2): tidak ada sinyal')
    expect(g).toContain('14:57 WIB')
    const p = buildMessage('pemulihan', { jenis: 'madi', detail: 'MADI 3 (Studio 2)', waktu: '15:10', durasi: '13 menit' })
    expect(p).toContain('PULIH')
    expect(p).toContain('13 menit')
  })
  it('laporan pagi memuat jam dan ringkasan', () => {
    const l = buildMessage('laporan', { waktu: '08:00', ringkasan: 'Siaran aman. 6 studio aktif.' })
    expect(l).toContain('Status siaran')
    expect(l).toContain('08:00 WIB')
    expect(l).toContain('Siaran aman. 6 studio aktif.')
  })
})

describe('parseConfig', () => {
  it('null untuk data rusak; menyaring isi yang tidak sah', () => {
    expect(parseConfig(null)).toBeNull()
    expect(parseConfig('{rusak')).toBeNull()
    const c = parseConfig(JSON.stringify({ reportTime: '99:99', cooldownMin: -5, recipients: [{ id: 'x', name: 'A', kind: 'orang', phone: '6281111111111', active: true, types: ['madi', 'zzz'], laporanPagi: true }, { bukan: 'penerima' }] }))
    expect(c?.reportTime).toBe(DEFAULT_CONFIG.reportTime)
    expect(c?.cooldownMin).toBe(DEFAULT_CONFIG.cooldownMin)
    expect(c?.recipients).toHaveLength(1)
    expect(c?.recipients[0].types).toEqual(['madi'])
  })
})

describe('formatPhone', () => {
  it('menampilkan nomor 62… dengan tanda hubung agar mudah dibaca', () => {
    expect(formatPhone('6281200000002')).toBe('+62 812-0000-0002')
    expect(formatPhone('628123456789')).toBe('+62 812-3456-789')
  })
})
