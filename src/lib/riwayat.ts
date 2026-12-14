// Riwayat perubahan status studio.
import type { RoomView, ViewRoom } from './lawo'
import { STATUS_TEXT } from './status'
import { toCsv } from './csv'
import { formatDateTime } from './utils'

export interface StatusEvent {
  tMs: number
  studio: string
  status: RoomView
}

/** Membandingkan status tampilan (empat tingkat) dengan yang sebelumnya; studio yang baru terlihat dicatat dengan status awalnya. */
export function diffStatuses(
  prev: ReadonlyMap<string, RoomView>,
  rooms: ViewRoom[],
  nowMs: number,
): { events: StatusEvent[]; next: Map<string, RoomView> } {
  const next = new Map(prev)
  const events: StatusEvent[] = []
  for (const r of rooms) {
    if (prev.get(r.id) === r.view) continue
    events.push({ tMs: nowMs, studio: r.name, status: r.view })
    next.set(r.id, r.view)
  }
  return { events, next }
}

/** Terbaru di atas; pencarian pada nama studio. */
export function filterEvents(events: StatusEvent[], query: string): StatusEvent[] {
  const q = query.trim().toLowerCase()
  return events.filter((e) => !q || e.studio.toLowerCase().includes(q)).sort((a, b) => b.tMs - a.tMs)
}

export function eventsCsv(events: StatusEvent[]): string {
  return toCsv(
    ['Waktu (WIB)', 'Studio', 'Status'],
    events.map((e) => [formatDateTime(e.tMs), e.studio, STATUS_TEXT[e.status].label]),
  )
}
