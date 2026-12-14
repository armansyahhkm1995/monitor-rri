// Riwayat perubahan status studio.
import type { Room, StudioStatus } from './lawo'
import { toCsv } from './csv'
import { formatDateTime } from './utils'

export interface StatusEvent {
  tMs: number
  studio: string
  status: StudioStatus
}

export const STATUS_LABEL: Record<StudioStatus, string> = {
  aktif: 'Aktif',
  tidak_aktif: 'Tidak aktif',
  tidak_diketahui: 'Tidak diketahui',
}

/** Membandingkan status terbaru dengan yang sebelumnya; studio yang baru terlihat dicatat dengan status awalnya. */
export function diffStatuses(
  prev: ReadonlyMap<string, StudioStatus>,
  rooms: Room[],
  nowMs: number,
): { events: StatusEvent[]; next: Map<string, StudioStatus> } {
  const next = new Map(prev)
  const events: StatusEvent[] = []
  for (const r of rooms) {
    if (prev.get(r.id) === r.status) continue
    events.push({ tMs: nowMs, studio: r.name, status: r.status })
    next.set(r.id, r.status)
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
    events.map((e) => [formatDateTime(e.tMs), e.studio, STATUS_LABEL[e.status]]),
  )
}
