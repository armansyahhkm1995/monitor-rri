import React from 'react'
import { Mic, Square } from 'lucide-react'
import { StatusBadge, STATUS_META } from './StatusBadge'
import { LevelMeter } from './LevelMeter'
import type { ViewRoom } from '../../lib/lawo'
import type { Meter } from '../../lib/pantauan'
import { formatDuration } from '../../lib/utils'

const lufs = (m: Meter) => (m.loudness === null ? '–' : `${m.loudness.toFixed(1)} LUFS`)

interface StudioTileProps {
  room: ViewRoom
  stale: boolean
  reason: string
  buses?: Meter[]
  /** Diisi bila ruangan ini punya siaran dan pengguna berhak mendengarkan. */
  onListen?: () => void
  isListening?: boolean
}

export const StudioTile: React.FC<StudioTileProps> = ({ room, stale, reason, buses = [], onListen, isListening = false }) => {
  const meta = STATUS_META[room.view]
  const unknown = room.view === 'tidak_terhubung'
  const alert = room.view === 'perlu_perhatian'
  const ring = unknown ? 'ring-4 ring-amber-200' : alert ? 'ring-4 ring-rose-200' : ''

  return (
    <article
      aria-label={`${room.name}, ${meta.label}`}
      className={`rounded-2xl border-2 bg-white p-5 sm:p-6 flex flex-col justify-between gap-4 ${meta.border} ${ring}`}
    >
      <div className="flex items-start justify-between gap-3">
        <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 min-w-0 truncate">{room.name}</h2>
        <div className="sm:scale-125 origin-top-right shrink-0">
          <StatusBadge status={room.view} stale={stale} />
        </div>
      </div>

      {unknown ? (
        <div className="flex items-center justify-center h-24 rounded-lg border border-dashed border-amber-200 bg-amber-50/50 text-sm text-amber-700">
          Level tidak terbaca dari VisTool
        </div>
      ) : (
        <LevelMeter left={room.left} right={room.right} frozen={stale} size="lg" emptyLabel={alert ? 'Terputus: hening' : 'Belum ada suara'} />
      )}

      <div className="text-base text-slate-600">
        {unknown ? (
          <>
            {meta.hint}
            {reason && <span className="block text-sm text-slate-500 mt-0.5">{reason}</span>}
          </>
        ) : (
          <>
            {meta.durationLabel} <span className="font-bold text-slate-900 text-xl tabular-nums">{formatDuration(room.elapsedMs)}</span>
          </>
        )}
      </div>

      {onListen && (
        <button
          type="button"
          onClick={onListen}
          aria-pressed={isListening}
          aria-label={isListening ? `Berhenti mendengarkan ${room.name}` : `Dengarkan ${room.name}`}
          className={`w-full inline-flex items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-sm font-semibold transition-colors ${
            isListening ? 'border-blue-600 bg-blue-600 text-white hover:bg-blue-700' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
          }`}
        >
          {isListening ? <Square className="w-4 h-4" aria-hidden /> : <Mic className="w-4 h-4" aria-hidden />}
          {isListening ? 'Berhenti' : 'Dengarkan siaran'}
        </button>
      )}

      {!unknown && buses.length > 0 && (
        <dl className="border-t border-slate-100 pt-3 space-y-1 text-xs">
          {buses.map((b) => (
            <div key={b.name} className="flex items-baseline justify-between gap-3">
              <dt className="text-slate-500 truncate">{b.name}</dt>
              <dd className={`tabular-nums font-medium shrink-0 ${stale || b.loudness === null ? 'text-slate-400' : 'text-slate-700'}`}>{lufs(b)}</dd>
            </div>
          ))}
        </dl>
      )}
    </article>
  )
}
