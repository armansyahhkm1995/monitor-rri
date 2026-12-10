import type { Thresholds } from './status'

export type ParseResult = { ok: true; value: Thresholds } | { ok: false; error: string }

const num = (s: string): number => (s.trim() === '' ? NaN : Number(s))

export function parseThresholds(v: { silenceDb: string; silenceSeconds: string; staleSeconds: string }): ParseResult {
  const db = num(v.silenceDb)
  const sec = num(v.silenceSeconds)
  const stale = num(v.staleSeconds)
  if ([db, sec, stale].some((n) => Number.isNaN(n))) return { ok: false, error: 'Semua kolom wajib diisi dengan angka.' }
  if (db > 0 || db < -90) return { ok: false, error: 'Batas hening harus antara -90 dan 0 dB.' }
  if (!Number.isInteger(sec) || sec < 1 || sec > 600) return { ok: false, error: 'Durasi hening harus bilangan bulat 1–600 detik.' }
  if (!Number.isInteger(stale) || stale < 1 || stale > 600) return { ok: false, error: 'Batas data usang harus bilangan bulat 1–600 detik.' }
  return { ok: true, value: { silenceDb: db, silenceSeconds: sec, staleSeconds: stale } }
}

export function sanitizeList<T>(raw: unknown, isValid: (x: unknown) => x is T, fallback: T[]): T[] {
  return Array.isArray(raw) && raw.every(isValid) ? raw : fallback
}

export function sanitizeThresholds(raw: unknown, defaults: Thresholds): Thresholds {
  if (typeof raw !== 'object' || raw === null) return defaults
  const r = raw as Record<string, unknown>
  const pick = (k: keyof Thresholds) => (typeof r[k] === 'number' && Number.isFinite(r[k] as number) ? (r[k] as number) : defaults[k])
  return { silenceDb: pick('silenceDb'), silenceSeconds: pick('silenceSeconds'), staleSeconds: pick('staleSeconds') }
}
