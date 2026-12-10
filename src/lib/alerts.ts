import type { Alert, AlertKind } from '../types'
import type { DerivedStatus } from './status'

export function acknowledge(
  alerts: Alert[],
  id: string,
  userName: string,
  now: number = Date.now(),
  note?: string,
): Alert[] {
  return alerts.map((a) =>
    a.id === id && !a.ackBy ? { ...a, ackBy: userName, ackAt: now, ackNote: note } : a,
  )
}

export function alertKindFor(d: DerivedStatus): AlertKind | null {
  if (d.status === 'tidak_terhubung') return 'ember_putus'
  if (d.status === 'perlu_perhatian') return d.audio === 'tidak_tersedia' ? 'stream_gagal' : 'hening'
  return null
}

export function syncAlerts(
  alerts: Alert[],
  studio: { id: string; name: string },
  derived: DerivedStatus,
  now: number,
  newId: () => string,
): Alert[] {
  const wanted = alertKindFor(derived)
  let hasWanted = false
  const next = alerts.map((a) => {
    if (a.studioId !== studio.id || a.resolvedAt) return a
    if (a.kind === wanted) {
      hasWanted = true
      return a
    }
    return { ...a, resolvedAt: now }
  })
  if (wanted && !hasWanted) {
    next.push({
      id: newId(),
      studioId: studio.id,
      studioName: studio.name,
      kind: wanted,
      level: wanted === 'hening' ? 'peringatan' : 'kritis',
      startedAt: now,
    })
  }
  return next
}

export function closeAlertsFor(alerts: Alert[], studioId: string, now: number): Alert[] {
  return alerts.map((x) => (x.studioId === studioId && !x.resolvedAt ? { ...x, resolvedAt: now } : x))
}
