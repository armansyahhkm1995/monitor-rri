export type StudioStatus = 'tidak_terhubung' | 'siaga' | 'aktif' | 'perlu_perhatian'
export type AudioState = 'ada_sinyal' | 'hening' | 'tidak_tersedia'

export interface StudioSignals {
  emberConnected: boolean
  streamAvailable: boolean
  levelDb: number | null
  activeChannels: number
  lastUpdateMs: number
}

export interface Thresholds {
  silenceDb: number
  silenceSeconds: number
  staleSeconds: number
}

export interface DerivedStatus {
  status: StudioStatus
  audio: AudioState
  stale: boolean
  reason?: string
}

export function deriveStudioStatus(
  s: StudioSignals,
  silentForSeconds: number,
  nowMs: number,
  t: Thresholds,
): DerivedStatus {
  const stale = nowMs - s.lastUpdateMs > t.staleSeconds * 1000

  if (!s.emberConnected) {
    return { status: 'tidak_terhubung', audio: 'tidak_tersedia', stale, reason: 'Koneksi Ember+ terputus' }
  }

  if (!s.streamAvailable) {
    return { status: 'perlu_perhatian', audio: 'tidak_tersedia', stale, reason: 'Stream audio tidak tersedia' }
  }

  const hasSignal = s.levelDb !== null && s.levelDb > t.silenceDb
  const audio: AudioState = hasSignal ? 'ada_sinyal' : 'hening'

  if (s.activeChannels > 0 && audio === 'hening' && silentForSeconds >= t.silenceSeconds) {
    return { status: 'perlu_perhatian', audio, stale, reason: 'Hening saat channel aktif' }
  }

  return { status: s.activeChannels > 0 ? 'aktif' : 'siaga', audio, stale }
}
