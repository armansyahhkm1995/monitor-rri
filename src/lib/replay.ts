// Memutar ulang rekaman data asli PoCo Monitor (paket mock Aldi) tanpa server.
// Logikanya sama dengan poco-mock/mock.py: rekaman diulang terus dan cap waktunya digeser ke sekarang.

interface StudioItem {
  name: string
  status: string
  since: number
  level: number | null
}
export interface StudioJson {
  reason: string
  threshold: number
  now: number
  studios: StudioItem[]
}
export interface DataJson {
  raw: {
    system?: { IN?: { NV?: string; SC?: string } }
    peripherals?: { MA?: { NR: number; TE?: string }[] }
  } & Record<string, unknown>
  state: { online?: boolean; lastOk?: number | null } & Record<string, unknown>
  started: number
  history?: HistoryRow[]
}
export interface HistoryRow {
  t: number
  online: boolean | undefined
  nv: number | null
  sc: number | null
  temps: Record<string, number>
}
interface Frame {
  t: number
  studio?: StudioJson
  data?: DataJson
}
export interface Recording {
  mulai: number
  frames: Frame[]
}

const clone = <T>(v: T): T => structuredClone(v)

// Angka pertama dalam teks, mis. "33℃" -> 33, "84.2 %)" -> 84.2
function number(text: unknown): number | null {
  const m = /-?\d+(\.\d+)?/.exec(String(text ?? ''))
  return m ? Number(m[0]) : null
}
// "3110 kB of 3695 kB (84.2 %)" -> 84.2
const percent = (text: string | undefined) => (text && text.includes('(') ? number(text.slice(text.lastIndexOf('(') + 1)) : null)

function lengthOf(rec: Recording) {
  return rec.frames[rec.frames.length - 1].t + 1
}
function positionSec(rec: Recording, beganMs: number, nowMs: number) {
  return ((nowMs - beganMs) / 1000) % lengthOf(rec)
}
function latest<T extends { t: number }>(frames: T[], at: number): T {
  let chosen = frames[0]
  for (const f of frames) {
    if (f.t > at) break
    chosen = f
  }
  return chosen
}

export function studioAt(rec: Recording, beganMs: number, nowMs: number): StudioJson {
  const frames = rec.frames.filter((f) => f.studio)
  const out = clone(latest(frames, positionSec(rec, beganMs, nowMs)).studio!)
  const now = nowMs / 1000
  const shift = now - out.now
  out.now = now
  for (const s of out.studios) s.since += shift
  return out
}

export function dataAt(rec: Recording, beganMs: number, nowMs: number): DataJson & { history: HistoryRow[] } {
  const frames = rec.frames.filter((f) => f.data)
  const frame = latest(frames, positionSec(rec, beganMs, nowMs))
  const out = clone(frame.data!)
  const offset = nowMs / 1000 - (rec.mulai + frame.t)
  out.started += offset
  if (out.state.lastOk) out.state.lastOk += offset
  const history: HistoryRow[] = []
  for (const f of frames) {
    if (f.t > frame.t) break
    const d = f.data!
    const ports = d.raw.peripherals?.MA ?? []
    const temps: Record<string, number> = {}
    for (const p of ports) {
      const t = number(p.TE)
      if (t !== null) temps[String(p.NR)] = t
    }
    history.push({
      t: rec.mulai + f.t + offset,
      online: d.state.online,
      nv: percent(d.raw.system?.IN?.NV),
      sc: percent(d.raw.system?.IN?.SC),
      temps,
    })
  }
  return { ...out, history }
}
