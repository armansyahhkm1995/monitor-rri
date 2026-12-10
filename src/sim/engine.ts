import type { Scenario, Studio } from '../types'
import { deriveStudioStatus, type DerivedStatus, type StudioSignals, type Thresholds } from '../lib/status'

export interface Runtime {
  signals: StudioSignals
  levelL: number | null
  levelR: number | null
  silentFor: number
  derived: DerivedStatus
}

const SILENT_FLOOR = -90

function levelFor(active: boolean, scenario: Scenario, nowMs: number): number {
  if (!active || scenario === 'hening') return SILENT_FLOOR + Math.random() * 2
  return -28 + Math.sin(nowMs / 700) * 8 + (Math.random() - 0.5) * 8
}

export function stepStudio(
  prev: Runtime | undefined,
  studio: Studio,
  scenario: Scenario,
  serverUp: boolean,
  nowMs: number,
  t: Thresholds,
): Runtime {
  // Server Monitor mati: seluruh data membeku, hanya penilaian usang yang berjalan
  if (!serverUp && prev) {
    return { ...prev, derived: deriveStudioStatus(prev.signals, prev.silentFor, nowMs, t) }
  }

  // Ember+ putus: data terakhir membeku (tidak ada pembaruan baru)
  if (scenario === 'ember_putus' && prev) {
    const signals = { ...prev.signals, emberConnected: false }
    return {
      ...prev,
      signals,
      derived: deriveStudioStatus(signals, prev.silentFor, nowMs, t),
    }
  }

  const activeChannels = studio.channels.filter((c) => c.on).length
  const streamAvailable = scenario !== 'stream_gagal'
  const emberConnected = scenario !== 'ember_putus'
  const base = levelFor(activeChannels > 0, scenario, nowMs)
  const levelL = streamAvailable ? base : null
  const levelR = streamAvailable ? base + (Math.random() - 0.5) * 3 : null

  const signals: StudioSignals = {
    emberConnected,
    streamAvailable,
    levelDb: levelL,
    activeChannels,
    lastUpdateMs: nowMs,
  }

  const silent = streamAvailable && levelL !== null && levelL <= t.silenceDb
  const silentFor = silent ? (prev?.silentFor ?? 0) + 1 : 0

  return {
    signals,
    levelL,
    levelR,
    silentFor,
    derived: deriveStudioStatus(signals, silentFor, nowMs, t),
  }
}
