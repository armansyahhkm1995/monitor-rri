// Notifikasi WhatsApp satu arah: admin mengatur penerima, jenis gangguan per penerima, jeda, dan jam laporan pagi.
// Penerima tidak bisa membalas. Logika murni di sini; pengiriman sungguhan adalah urusan layanan di server.

export type Kategori = 'Studio' | 'Transmisi' | 'Perangkat'
export interface JenisGangguan {
  id: string
  label: string
  hint: string
  kategori: Kategori
  tingkat: 'kritis' | 'peringatan'
}

/** Petakan dari sumber alarm yang sudah ada di aplikasi: silenceAlarms, pcAlarmAlerts, healthAlarms, dan status studio. */
export const JENIS_GANGGUAN = [
  { id: 'studio-terputus', label: 'Studio terputus', hint: 'Tadinya bersuara, kini hening', kategori: 'Studio', tingkat: 'kritis' },
  { id: 'studio-tidak-terbaca', label: 'Studio tidak terbaca', hint: 'Level audio studio tidak bisa dibaca', kategori: 'Studio', tingkat: 'peringatan' },
  { id: 'jalur-hening', label: 'Jalur pemancar, DAB+, atau satelit hening', hint: 'PPM TX tidak ada suara', kategori: 'Transmisi', tingkat: 'kritis' },
  { id: 'pc-alarm', label: 'Alarm Power Core', hint: 'Alarm Power Core yang gagal', kategori: 'Transmisi', tingkat: 'kritis' },
  { id: 'pc-tidak-terbaca', label: 'Power Core tidak terbaca', hint: 'Data VisTool Power Core tidak bisa diambil', kategori: 'Transmisi', tingkat: 'peringatan' },
  { id: 'data-pc-studio', label: 'Data PC studio tidak masuk', hint: 'PC studio berhenti mengirim data', kategori: 'Studio', tingkat: 'peringatan' },
  { id: 'madi', label: 'Gangguan MADI', hint: 'Port MADI gangguan atau suhu tinggi', kategori: 'Perangkat', tingkat: 'kritis' },
  { id: 'poco-offline', label: 'PoCo tidak bisa dihubungi', hint: 'Perangkat tidak merespons atau login ditolak', kategori: 'Perangkat', tingkat: 'kritis' },
  { id: 'penyimpanan', label: 'NVRAM atau SD card hampir penuh', hint: 'Sisa ruang di bawah batas', kategori: 'Perangkat', tingkat: 'peringatan' },
] as const satisfies readonly JenisGangguan[]

export type JenisId = (typeof JENIS_GANGGUAN)[number]['id']
const KNOWN: ReadonlySet<string> = new Set(JENIS_GANGGUAN.map((j) => j.id))
export const ALL_JENIS: JenisId[] = JENIS_GANGGUAN.map((j) => j.id)
export const jenisLabel = (id: JenisId) => JENIS_GANGGUAN.find((j) => j.id === id)?.label ?? id

export const MAX_RECIPIENTS = 10
export type Kind = 'orang' | 'grup'

export interface Recipient {
  id: string
  name: string
  kind: Kind
  /** 62…, hanya untuk orang */
  phone: string | null
  active: boolean
  types: JenisId[]
  laporanPagi: boolean
}

export interface Config {
  recipients: Recipient[]
  /** Jeda minimal antar pesan untuk gangguan yang sama, dalam menit */
  cooldownMin: number
  /** Kirim satu pengingat bila gangguan belum pulih setelah jeda */
  reminder: boolean
  reportEnabled: boolean
  /** HH:MM WIB */
  reportTime: string
}

export const DEFAULT_CONFIG: Config = { recipients: [], cooldownMin: 10, reminder: true, reportEnabled: true, reportTime: '08:00' }

export type ConfigResult = { ok: true; config: Config } | { ok: false; error: string }
const fail = (error: string): ConfigResult => ({ ok: false, error })

export function normalizePhone(raw: string): string | null {
  const digits = raw.replace(/[\s\-().]/g, '')
  if (!/^\+?\d+$/.test(digits)) return null
  const d = digits.startsWith('+') ? digits.slice(1) : digits
  const local = d.startsWith('62') ? d.slice(2) : d.startsWith('0') ? d.slice(1) : null
  if (local === null || !local.startsWith('8')) return null
  return /^\d{9,12}$/.test(local) ? `62${local}` : null
}

export const validTime = (t: string): boolean => /^([01]\d|2[0-3]):[0-5]\d$/.test(t)

const cleanTypes = (raw: unknown): JenisId[] => (Array.isArray(raw) ? [...new Set(raw.filter((x): x is JenisId => typeof x === 'string' && KNOWN.has(x)))] : [])

export interface RecipientInput {
  name: string
  kind: Kind
  phone?: string
}

export function addRecipient(config: Config, input: RecipientInput): ConfigResult {
  const name = input.name.trim()
  if (!name) return fail('Nama wajib diisi.')
  if (config.recipients.length >= MAX_RECIPIENTS) return fail(`Penerima sudah mencapai batas ${MAX_RECIPIENTS}.`)
  let phone: string | null = null
  if (input.kind === 'orang') {
    phone = normalizePhone(input.phone ?? '')
    if (!phone) return fail('Nomor tidak valid. Contoh: 08123456789 atau +628123456789.')
    const dup = config.recipients.find((r) => r.phone === phone)
    if (dup) return fail(`Nomor ini sudah terdaftar sebagai ${dup.name}.`)
  } else if (config.recipients.some((r) => r.kind === 'grup' && r.name.toLowerCase() === name.toLowerCase())) {
    return fail('Grup dengan nama ini sudah terdaftar.')
  }
  const next = Math.max(0, ...config.recipients.map((r) => Number(r.id.replace(/\D/g, '')) || 0)) + 1
  const added: Recipient = { id: `p${next}`, name, kind: input.kind, phone, active: true, types: [...ALL_JENIS], laporanPagi: true }
  return { ok: true, config: { ...config, recipients: [...config.recipients, added] } }
}

export type RecipientPatch = Partial<Pick<Recipient, 'types' | 'active' | 'laporanPagi'>>

export function updateRecipient(config: Config, id: string, patch: RecipientPatch): Config {
  return {
    ...config,
    recipients: config.recipients.map((r) => (r.id === id ? { ...r, ...patch, types: patch.types ? cleanTypes(patch.types) : r.types } : r)),
  }
}

export const removeRecipient = (config: Config, id: string): Config => ({ ...config, recipients: config.recipients.filter((r) => r.id !== id) })

export const recipientsFor = (config: Config, jenis: JenisId): Recipient[] => config.recipients.filter((r) => r.active && r.types.includes(jenis))

/** Gangguan yang sama tidak dikirim ulang sebelum jeda habis. */
export const shouldSend = (lastSentMs: number | null, nowMs: number, cooldownMin: number): boolean => lastSentMs === null || nowMs - lastSentMs >= cooldownMin * 60_000

export type PesanKind = 'gangguan' | 'pengingat' | 'pemulihan' | 'laporan'
export interface PesanData {
  jenis?: JenisId
  detail?: string
  waktu: string
  durasi?: string
  ringkasan?: string
}

/** Teks pesan WhatsApp; dipakai pratinjau dan pengiriman agar keduanya selalu sama. */
export function buildMessage(kind: PesanKind, d: PesanData): string {
  const jenis = d.jenis ? jenisLabel(d.jenis) : ''
  const waktu = `${d.waktu} WIB`
  switch (kind) {
    case 'gangguan':
      return `🔴 *GANGGUAN*\n*${jenis}*\n${d.detail ?? ''}\n\nMonitoring Studio RRI · ${waktu}`
    case 'pengingat':
      return `🟠 *MASIH BERGANGGUAN*\n*${jenis}*\n${d.detail ?? ''}${d.durasi ? `\nSudah berlangsung ${d.durasi}.` : ''}\n\nMonitoring Studio RRI · ${waktu}`
    case 'pemulihan':
      return `🟢 *PULIH*\n*${jenis}*\n${d.detail ?? ''}${d.durasi ? `\nGangguan berlangsung ${d.durasi}.` : ''}\n\nMonitoring Studio RRI · ${waktu}`
    case 'laporan':
      return `📻 *Status siaran pagi*\n${d.ringkasan ?? ''}\n\nMonitoring Studio RRI · ${waktu}`
  }
}

function parseRecipient(x: unknown): Recipient | null {
  if (typeof x !== 'object' || x === null) return null
  const o = x as Record<string, unknown>
  if (typeof o.id !== 'string' || typeof o.name !== 'string' || !o.name.trim()) return null
  const kind: Kind = o.kind === 'grup' ? 'grup' : 'orang'
  const phone = kind === 'orang' && typeof o.phone === 'string' ? normalizePhone(o.phone) : null
  if (kind === 'orang' && !phone) return null
  return { id: o.id, name: o.name.trim(), kind, phone, active: o.active !== false, types: cleanTypes(o.types), laporanPagi: o.laporanPagi !== false }
}

export function parseConfig(raw: string | null): Config | null {
  if (!raw) return null
  let json: unknown
  try {
    json = JSON.parse(raw)
  } catch {
    return null
  }
  if (typeof json !== 'object' || json === null) return null
  const o = json as Record<string, unknown>
  const recipients = (Array.isArray(o.recipients) ? o.recipients : []).map(parseRecipient).filter((r): r is Recipient => r !== null).slice(0, MAX_RECIPIENTS)
  return {
    recipients,
    cooldownMin: typeof o.cooldownMin === 'number' && o.cooldownMin >= 1 && o.cooldownMin <= 120 ? Math.round(o.cooldownMin) : DEFAULT_CONFIG.cooldownMin,
    reminder: o.reminder !== false,
    reportEnabled: o.reportEnabled !== false,
    reportTime: typeof o.reportTime === 'string' && validTime(o.reportTime) ? o.reportTime : DEFAULT_CONFIG.reportTime,
  }
}

/** 6281200000002 → +62 812-0000-0002 */
export function formatPhone(p: string): string {
  const local = p.startsWith('62') ? p.slice(2) : p
  return `+62 ${[local.slice(0, 3), local.slice(3, 7), local.slice(7)].filter(Boolean).join('-')}`
}
