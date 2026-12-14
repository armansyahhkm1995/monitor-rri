// Halaman PANTAUAN dari VisTool: meter studio dan jalur transmisi, rute sumber ke tujuan, dan alarm Power Core.
// Semua fungsi murni dan tahan terhadap respons rusak.
import { isObj, num, str } from './guard'
import { slug, type HealthAlarm, type ViewRoom } from './lawo'
import type { Connection } from './koneksi'

export type MeterPage = 'studio' | 'transmisi'
export interface Meter {
  name: string
  page: MeterPage
  /** Terisi hanya untuk meter bus studio */
  studioId: string | null
  left: number | null
  right: number | null
  /** LUFS */
  loudness: number | null
}
export interface RouteRow {
  destination: string
  /** null = teks sumber tidak terbaca, bukan berarti rute kosong */
  source: string | null
  group: string
}
export interface PcAlarm {
  name: string
  /** null = tidak pasti */
  ok: boolean | null
}
export interface Pantauan {
  meters: Meter[]
  routes: RouteRow[]
  alarms: PcAlarm[]
}

export const AUDIO_THRESHOLD_DB = -40
export const OTHER_GROUP = 'Lainnya'

export function parsePantauan(json: unknown): Pantauan {
  const out: Pantauan = { meters: [], routes: [], alarms: [] }
  if (!isObj(json)) return out

  if (Array.isArray(json.meters))
    for (const m of json.meters) {
      if (!isObj(m) || !str(m.name)) continue
      const page: MeterPage | null = m.page === 'PPM ON AIR' ? 'studio' : m.page === 'PPM TX' ? 'transmisi' : null
      if (!page) continue
      out.meters.push({
        name: str(m.name),
        page,
        studioId: page === 'studio' && str(m.studio) ? slug(str(m.studio)) : null,
        left: num(m.left),
        right: num(m.right),
        loudness: num(m.loudness),
      })
    }

  if (Array.isArray(json.routes))
    for (const r of json.routes) {
      if (!isObj(r) || !str(r.destination)) continue
      out.routes.push({ destination: str(r.destination), source: str(r.source) || null, group: str(r.studio) || OTHER_GROUP })
    }

  if (Array.isArray(json.alarms))
    for (const a of json.alarms) {
      if (!isObj(a) || !str(a.name)) continue
      out.alarms.push({ name: str(a.name), ok: typeof a.ok === 'boolean' ? a.ok : null })
    }
  return out
}

export const hasAudio = (m: Meter): boolean => Math.max(m.left ?? -Infinity, m.right ?? -Infinity) > AUDIO_THRESHOLD_DB

export function splitLines(meters: Meter[]): { audio: Meter[]; quiet: Meter[] } {
  const lines = meters.filter((m) => m.page === 'transmisi')
  return { audio: lines.filter(hasAudio), quiet: lines.filter((m) => !hasAudio(m)) }
}

export const busesOf = (meters: Meter[], studioId: string): Meter[] => meters.filter((m) => m.page === 'studio' && m.studioId === studioId)

export const LINE_GROUPS = ['Ke pemancar', 'DAB+', 'Satelit', 'Sumber lain'] as const
export function lineGroup(name: string): (typeof LINE_GROUPS)[number] {
  if (/satelit/i.test(name)) return 'Satelit'
  if (/^tx dab\+/i.test(name)) return 'DAB+'
  if (/^codec .*>\s*tx/i.test(name)) return 'Ke pemancar'
  return 'Sumber lain'
}

export function summarizeRoutes(routes: RouteRow[]): { total: number; unknown: number; groups: { group: string; count: number }[] } {
  const groups = new Map<string, number>()
  for (const r of routes) groups.set(r.group, (groups.get(r.group) ?? 0) + 1)
  return {
    total: routes.length,
    unknown: routes.filter((r) => r.source === null).length,
    groups: [...groups].map(([group, count]) => ({ group, count })),
  }
}

/** Sumber yang tidak terbaca ditaruh paling atas; urutan lain dipertahankan. */
export function filterRoutes(routes: RouteRow[], query: string): RouteRow[] {
  const q = query.trim().toLowerCase()
  const hit = (r: RouteRow) => !q || `${r.destination} ${r.source ?? ''} ${r.group}`.toLowerCase().includes(q)
  const list = routes.filter(hit)
  return [...list.filter((r) => r.source === null), ...list.filter((r) => r.source !== null)]
}

export const ROUTER_GROUPS = ['Pro 1', 'Pro 2', 'Pro 3', 'Pro 4', OTHER_GROUP] as const

/** Rute per router (Pro 1 sampai Pro 4, lalu Lainnya); kelompok yang tidak dikenal masuk Lainnya, kelompok kosong dibuang. */
export function groupRoutes(routes: RouteRow[]): { name: string; rows: RouteRow[]; unknown: number }[] {
  const known = new Set<string>(ROUTER_GROUPS)
  const nameOf = (r: RouteRow) => (known.has(r.group) ? r.group : OTHER_GROUP)
  return ROUTER_GROUPS.map((name) => {
    const rows = filterRoutes(routes.filter((r) => nameOf(r) === name), '')
    return { name, rows, unknown: rows.filter((r) => r.source === null).length }
  }).filter((g) => g.rows.length > 0)
}

// ---------- Ringkasan "apakah siaran aman?" ----------

export type OverallLevel = 'menunggu' | 'usang' | 'masalah' | 'perhatian' | 'siaga' | 'aman'
export interface Overall {
  level: OverallLevel
  title: string
  reasons: string[]
}

export function overallStatus(i: { rooms: ViewRoom[] | null; pcAlarms: PcAlarm[]; deviceAlarms: HealthAlarm[]; connection: Connection }): Overall {
  if (i.connection === 'usang')
    return { level: 'usang', title: 'Data usang', reasons: ['Aplikasi PoCo Monitor tidak menjawab. Angka yang tampil adalah data terakhir.'] }
  if (i.rooms === null) return { level: 'menunggu', title: 'Menunggu data', reasons: [] }

  const problems: string[] = []
  const notes: string[] = []
  for (const r of i.rooms) {
    if (r.view === 'perlu_perhatian') problems.push(`${r.name}: terputus, tidak ada suara`)
    if (r.view === 'tidak_terhubung') notes.push(`${r.name}: level tidak terbaca`)
  }
  for (const a of i.pcAlarms) {
    if (a.ok === false) problems.push(`Alarm Power Core: ${a.name}`)
    if (a.ok === null) notes.push(`Alarm Power Core: ${a.name} tidak pasti`)
  }
  for (const a of i.deviceAlarms) (a.level === 'kritis' ? problems : notes).push(a.text)

  if (problems.length) return { level: 'masalah', title: 'Ada masalah', reasons: [...problems, ...notes] }
  if (notes.length) return { level: 'perhatian', title: 'Perlu diperhatikan', reasons: notes }
  if (!i.rooms.some((r) => r.view === 'aktif')) return { level: 'siaga', title: 'Belum ada suara di semua studio', reasons: [] }
  return { level: 'aman', title: 'Siaran aman', reasons: [] }
}

/** Alarm Power Core yang gagal menjadi toast kritis; yang tidak pasti hanya masuk ringkasan. */
export function pcAlarmAlerts(alarms: PcAlarm[]): HealthAlarm[] {
  return alarms
    .filter((a) => a.ok === false)
    .map((a) => ({ key: `pc-${slug(a.name)}`, level: 'kritis' as const, text: `Alarm Power Core: ${a.name}` }))
}
