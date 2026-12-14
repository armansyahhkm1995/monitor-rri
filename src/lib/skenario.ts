// Skenario untuk mode demo: ?skenario=hening|alarm|putus|buta|malam. Berguna untuk melihat semua keadaan tampilan.
import type { StudioJson } from './replay'

export type Skenario = 'normal' | 'alarm' | 'hening' | 'putus' | 'buta' | 'malam'
const ALL: Skenario[] = ['normal', 'alarm', 'hening', 'putus', 'buta', 'malam']
/** Detik sesudah halaman dibuka sebelum skenario "hening" dan "putus" mulai */
export const SKENARIO_DELAY_MS = 20_000

export function parseSkenario(search: string): Skenario {
  const v = new URLSearchParams(search).get('skenario')
  return ALL.find((s) => s === v) ?? 'normal'
}

const HENING_STUDIO = 'Pro 2'

export function applyStudio(s: Skenario, json: StudioJson, beganMs: number, nowMs: number): StudioJson {
  if (s === 'hening') {
    if (nowMs - beganMs < SKENARIO_DELAY_MS) return json
    const since = (beganMs + SKENARIO_DELAY_MS) / 1000
    return { ...json, studios: json.studios.map((st) => (st.name === HENING_STUDIO ? { ...st, status: 'tidak aktif', level: null, since } : st)) }
  }
  if (s === 'buta')
    return {
      ...json,
      reason: 'Jendela VisTool tidak terbaca (contoh skenario).',
      studios: json.studios.map((st) => ({ ...st, status: 'tidak diketahui', level: null })),
    }
  if (s === 'malam') return { ...json, studios: json.studios.map((st) => ({ ...st, status: 'tidak aktif', level: null })) }
  return json
}

export function applyAlarms<T extends { name: string; ok: boolean | null }>(s: Skenario, alarms: T[]): T[] {
  return s === 'alarm' ? alarms.map((a) => (a.name === 'PSU 2' ? { ...a, ok: false } : a)) : alarms
}

export const isDown = (s: Skenario, beganMs: number, nowMs: number): boolean => s === 'putus' && nowMs - beganMs >= SKENARIO_DELAY_MS
