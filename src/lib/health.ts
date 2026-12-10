import type { Studio } from '../types'
import type { Runtime } from '../sim/engine'

export type HealthLevel = 'ok' | 'sebagian' | 'gagal' | 'tidak_diketahui'

export interface SourceHealthItem {
  level: HealthLevel
  affected: string[]
}

export interface SourceHealth {
  ember: SourceHealthItem
  audio: SourceHealthItem
  server: SourceHealthItem
}

function levelFor(total: number, failed: number): HealthLevel {
  if (total === 0) return 'tidak_diketahui'
  if (failed === 0) return 'ok'
  return failed === total ? 'gagal' : 'sebagian'
}

export function computeSourceHealth(
  studios: Studio[],
  runtimes: Record<string, Runtime>,
  serverUp: boolean,
): SourceHealth {
  const server: SourceHealthItem = { level: serverUp ? 'ok' : 'gagal', affected: [] }
  if (!serverUp) {
    return {
      server,
      ember: { level: 'tidak_diketahui', affected: [] },
      audio: { level: 'tidak_diketahui', affected: [] },
    }
  }
  const active = studios.filter((s) => s.enabled && runtimes[s.id])
  const emberFail = active.filter((s) => !runtimes[s.id].signals.emberConnected).map((s) => s.id)
  const audioFail = active.filter((s) => !runtimes[s.id].signals.streamAvailable).map((s) => s.id)
  return {
    server,
    ember: { level: levelFor(active.length, emberFail.length), affected: emberFail },
    audio: { level: levelFor(active.length, audioFail.length), affected: audioFail },
  }
}
