const FLOOR_DB = -60

export function meterPercent(db: number | null): number {
  if (db === null) return 0
  const clamped = Math.min(0, Math.max(FLOOR_DB, db))
  return Math.round(((clamped - FLOOR_DB) / -FLOOR_DB) * 100)
}

export function meterTone(db: number): 'ok' | 'warn' | 'hot' {
  if (db > -6) return 'hot'
  if (db > -12) return 'warn'
  return 'ok'
}

export function formatDb(db: number | null): string {
  if (db === null) return '—'
  if (db < FLOOR_DB) return '< -60 dB'
  return `${db.toFixed(1)} dB`
}
