// Adapter data nyata: membaca API aplikasi PoCo Monitor (Lawo Power Core + VisTool).
// Semua fungsi murni dan tahan terhadap respons rusak: tampilan tidak boleh runtuh karena data.

export type StudioStatus = 'aktif' | 'tidak_aktif' | 'tidak_diketahui'

export interface Room {
  id: string
  name: string
  status: StudioStatus
  /** Lama berada di status ini, dihitung dari jam server agar kebal selisih jam browser. */
  elapsedMs: number
  /** Level dalam dB. Bila API belum memisahkan kiri dan kanan, keduanya memakai level gabungan. */
  left: number | null
  right: number | null
}

export interface StudioFeed {
  rooms: Room[]
  reason: string
  threshold: number | null
  serverNowMs: number | null
}

type Obj = Record<string, unknown>
const isObj = (x: unknown): x is Obj => typeof x === 'object' && x !== null && !Array.isArray(x)
const num = (x: unknown): number | null => (typeof x === 'number' && Number.isFinite(x) ? x : null)
const str = (x: unknown): string => (typeof x === 'string' ? x : '')

export const slug = (name: string) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

const STATUS: Record<string, StudioStatus> = {
  aktif: 'aktif',
  'tidak aktif': 'tidak_aktif',
  'tidak diketahui': 'tidak_diketahui',
}

export function parseStudios(json: unknown): StudioFeed {
  const empty: StudioFeed = { rooms: [], reason: '', threshold: null, serverNowMs: null }
  if (!isObj(json) || !Array.isArray(json.studios)) return empty

  const now = num(json.now)
  const rooms: Room[] = []
  for (const item of json.studios) {
    if (!isObj(item) || !str(item.name)) continue
    const level = num(item.level)
    const since = num(item.since)
    rooms.push({
      id: slug(str(item.name)),
      name: str(item.name),
      // Status yang tidak dikenal tidak boleh tampil seolah-olah aktif
      status: STATUS[str(item.status)] ?? 'tidak_diketahui',
      elapsedMs: now !== null && since !== null ? Math.max(0, Math.round((now - since) * 1000)) : 0,
      left: 'left' in item ? num(item.left) : level,
      right: 'right' in item ? num(item.right) : level,
    })
  }
  return { rooms, reason: str(json.reason), threshold: num(json.threshold), serverNowMs: now === null ? null : now * 1000 }
}

// ---------- Status empat tingkat (sama dengan build pertama) ----------
// Aktif, Siaga, Perlu perhatian, Tidak terhubung. API Aldi hanya punya tiga status mentah dan tidak tahu
// "channel aktif", jadi "pernah aktif" dicatat di browser sejak halaman dibuka.

export type RoomView = 'aktif' | 'siaga' | 'perlu_perhatian' | 'tidak_terhubung'
export interface ViewRoom extends Room {
  view: RoomView
}
/** Lama hening (dtk) dari studio yang tadinya aktif sebelum jadi Perlu perhatian. Dugaan awal, perlu disepakati dengan teknisi RRI. */
export const DEFAULT_SILENCE_SECONDS = 10

function viewOf(room: Room, wasActive: boolean, silenceSeconds: number): RoomView {
  if (room.status === 'tidak_diketahui') return 'tidak_terhubung'
  if (room.status === 'aktif') return 'aktif'
  if (!wasActive) return 'siaga'
  return room.elapsedMs >= silenceSeconds * 1000 ? 'perlu_perhatian' : 'aktif'
}

export function withView(rooms: Room[], everActive: ReadonlySet<string>, silenceSeconds: number): ViewRoom[] {
  return rooms.map((r) => ({ ...r, view: viewOf(r, everActive.has(r.id), silenceSeconds) }))
}

export function countByView(rooms: ViewRoom[]): Record<RoomView, number> {
  const c: Record<RoomView, number> = { aktif: 0, siaga: 0, perlu_perhatian: 0, tidak_terhubung: 0 }
  for (const r of rooms) c[r.view]++
  return c
}

const URGENCY: Record<RoomView, number> = { perlu_perhatian: 0, tidak_terhubung: 1, aktif: 2, siaga: 3 }

/** Studio yang paling butuh perhatian di atas. Urutan awal dipertahankan untuk status yang sama. */
export function sortByUrgency(rooms: ViewRoom[]): ViewRoom[] {
  return rooms
    .map((r, i) => ({ r, i }))
    .sort((a, b) => URGENCY[a.r.view] - URGENCY[b.r.view] || a.i - b.i)
    .map((x) => x.r)
}

export function silenceAlarms(rooms: ViewRoom[]): HealthAlarm[] {
  return rooms
    .filter((r) => r.view === 'perlu_perhatian')
    .map((r) => ({
      key: `hening-${r.id}`,
      level: 'kritis' as const,
      text: `${r.name}: tidak ada audio selama ${Math.round(r.elapsedMs / 1000)} dtk padahal sebelumnya aktif`,
    }))
}

// ---------- Kesehatan perangkat (PoCo) ----------

export interface HealthLimits {
  tempC: number
  nvramMin: number
  sdMin: number
}
export const DEFAULT_HEALTH_LIMITS: HealthLimits = { tempC: 60, nvramMin: 10, sdMin: 10 }

export type PortKind = 'normal' | 'gangguan' | 'tidak_dipakai' | 'suhu_tinggi'
export interface PortStatus {
  kind: PortKind
  reason: string
}

export interface HealthPort {
  nr: number
  location: string
  configured: boolean
  detected: boolean
  sfp: boolean
  signal: boolean
  tempC: number | null
  modes: string[]
  status: PortStatus
}

export interface Health {
  online: boolean
  loginRejected: boolean
  staleParts: string[]
  lastOkMs: number | null
  title: string
  deviceClock: string
  nvramFreePct: number | null
  sdFreePct: number | null
  ports: HealthPort[]
  network: { configured: number; outgoing: number; incoming: number }
  ptp: { diff: string; correction: string } | null
  history: { tMs: number; temps: Record<string, number> }[]
  fetchOk: number
  fetchFail: number
}

const tempOf = (t: unknown): number | null => {
  const m = /-?[\d.]+/.exec(str(t))
  return m ? parseFloat(m[0]) : null
}
const pctOf = (t: unknown): number | null => {
  const m = /\(([\d.]+)\s*%\)/.exec(str(t))
  return m ? parseFloat(m[1]) : null
}

export function portStatus(m: Obj, limits: HealthLimits): PortStatus {
  if (m.CO !== 'yes') return { kind: 'tidak_dipakai', reason: '' }
  const missing: string[] = []
  if (m.DE !== 'yes') missing.push('port tidak terdeteksi')
  if (m.SF !== 'yes') missing.push('modul SFP tidak ada')
  if (m.SI !== 'yes') missing.push('tidak ada sinyal')
  if (missing.length) return { kind: 'gangguan', reason: missing.join(', ') }
  const t = tempOf(m.TE)
  if (t !== null && t >= limits.tempC) return { kind: 'suhu_tinggi', reason: `${t} °C, batas ${limits.tempC} °C` }
  return { kind: 'normal', reason: '' }
}

const MODES: [string, string][] = [
  ['TX', 'Tx64'],
  ['TC', 'TxCopy'],
  ['XO', 'XOver'],
  ['AX', 'AIOX'],
]

export function parseHealth(json: unknown, limits: HealthLimits): Health {
  const off: Health = {
    online: false,
    loginRejected: false,
    staleParts: [],
    lastOkMs: null,
    title: '',
    deviceClock: '',
    nvramFreePct: null,
    sdFreePct: null,
    ports: [],
    network: { configured: 0, outgoing: 0, incoming: 0 },
    ptp: null,
    history: [],
    fetchOk: 0,
    fetchFail: 0,
  }
  if (!isObj(json)) return off

  const raw = isObj(json.raw) ? json.raw : {}
  const state = isObj(json.state) ? json.state : {}
  const info = isObj(raw.system) && isObj(raw.system.IN) ? raw.system.IN : {}
  const ma = isObj(raw.peripherals) && Array.isArray(raw.peripherals.MA) ? raw.peripherals.MA : []
  const tcp = isObj(raw.tcp) ? raw.tcp : {}
  const pt = isObj(raw.ravenna) && isObj(raw.ravenna.PT) ? raw.ravenna.PT : {}
  const len = (k: string) => (Array.isArray(tcp[k]) ? (tcp[k] as unknown[]).length : 0)
  const lastOk = num(state.lastOk)

  const ports: HealthPort[] = []
  for (const p of ma) {
    // Slot kosong hanya membawa nomor port; abaikan
    if (!isObj(p) || Object.keys(p).length <= 1) continue
    ports.push({
      nr: num(p.NR) ?? 0,
      location: str(p.LO),
      configured: p.CO === 'yes',
      detected: p.DE === 'yes',
      sfp: p.SF === 'yes',
      signal: p.SI === 'yes',
      tempC: tempOf(p.TE),
      modes: MODES.filter(([k]) => p[k] === 'yes').map(([, label]) => label),
      status: portStatus(p, limits),
    })
  }

  const hist = Array.isArray(json.history) ? json.history : []
  const history = hist.filter(isObj).map((h) => {
    const temps: Record<string, number> = {}
    if (isObj(h.temps)) for (const [k, v] of Object.entries(h.temps)) if (num(v) !== null) temps[k] = v as number
    return { tMs: (num(h.t) ?? 0) * 1000, temps }
  })

  const hasPtp = !!(pt.TT || pt.TL || pt.TD || pt.CD)
  return {
    online: state.online === true,
    loginRejected: state.login === 'ditolak',
    staleParts: Array.isArray(state.stale) ? state.stale.filter((s): s is string => typeof s === 'string') : [],
    lastOkMs: lastOk === null ? null : lastOk * 1000,
    title: str(info.TT),
    deviceClock: `${str(info.SD)} ${str(info.ST)}`.trim(),
    nvramFreePct: pctOf(info.NV),
    sdFreePct: pctOf(info.SC),
    ports,
    network: { configured: len('NC'), outgoing: len('NL'), incoming: len('NR') },
    ptp: hasPtp ? { diff: str(pt.TD), correction: str(pt.CD) } : null,
    history,
    fetchOk: num(json.ok) ?? 0,
    fetchFail: num(json.fail) ?? 0,
  }
}

export interface HealthAlarm {
  /** Tetap sama selama masalahnya sama, walau angkanya berubah; dipakai agar toast tidak berulang */
  key: string
  level: 'kritis' | 'peringatan'
  text: string
}

export function healthAlarms(h: Health, limits: HealthLimits): HealthAlarm[] {
  if (!h.online) {
    return [
      {
        key: 'poco-offline',
        level: 'kritis',
        text: h.loginRejected
          ? 'Login ke PoCo ditolak. Periksa kata sandi dan level akses, lalu jalankan ulang aplikasi monitor.'
          : 'PoCo tidak bisa dihubungi. Angka yang tampil adalah data terakhir.',
      },
    ]
  }
  const out: HealthAlarm[] = []
  if (h.nvramFreePct !== null && h.nvramFreePct <= limits.nvramMin)
    out.push({ key: 'nvram', level: 'peringatan', text: `Sisa NVRAM tinggal ${h.nvramFreePct}% (minimum ${limits.nvramMin}%)` })
  if (h.sdFreePct !== null && h.sdFreePct <= limits.sdMin)
    out.push({ key: 'sdcard', level: 'peringatan', text: `Sisa SD card tinggal ${h.sdFreePct}% (minimum ${limits.sdMin}%)` })
  for (const p of h.ports)
    if (p.status.kind === 'gangguan' || p.status.kind === 'suhu_tinggi')
      out.push({ key: `madi-${p.nr}`, level: 'kritis', text: `MADI ${p.nr} (${p.location || '-'}): ${p.status.reason}` })
  if (h.staleParts.length) out.push({ key: 'data-gagal', level: 'peringatan', text: `Sebagian data gagal diambil: ${h.staleParts.join(', ')}` })
  return out
}

/** Alarm yang belum ada di `active` (kumpulan kunci alarm pada pembaruan sebelumnya). */
export function newAlarms(active: ReadonlySet<string>, alarms: HealthAlarm[]): HealthAlarm[] {
  return alarms.filter((a) => !active.has(a.key))
}
