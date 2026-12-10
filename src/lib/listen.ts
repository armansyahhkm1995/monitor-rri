import type { AppPage } from '../types'
import type { DerivedStatus } from './status'

export function nextListening(current: string | null, requested: string | null): string | null {
  if (requested === null || requested === current) return null
  return requested
}

const LISTEN_PAGES: AppPage[] = ['dashboard', 'studio_detail']

export function nextListeningOnNavigate(current: string | null, page: AppPage): string | null {
  return LISTEN_PAGES.includes(page) ? current : null
}

export function listenBlockReason(d: DerivedStatus): string | null {
  if (d.audio === 'tidak_tersedia') return 'Audio tidak tersedia untuk studio ini.'
  if (d.stale) return 'Data usang; audio tidak dapat didengar.'
  return null
}
