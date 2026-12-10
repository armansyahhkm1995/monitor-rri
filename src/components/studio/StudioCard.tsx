import React from 'react'
import { Card } from '../ui/card'
import { StatusBadge, STATUS_META } from './StatusBadge'
import { LevelMeter } from './LevelMeter'
import { ListenButton } from './ListenButton'
import type { Studio } from '../../types'
import type { Runtime } from '../../sim/engine'
import { useApp } from '../../context/AppContext'
import { formatClock } from '../../lib/utils'

export const StudioCard: React.FC<{ studio: Studio; runtime: Runtime; onOpen: () => void }> = ({ studio, runtime, onOpen }) => {
  const { listeningStudioId } = useApp()
  const d = runtime.derived
  const frozen = d.stale || d.status === 'tidak_terhubung'
  const listening = listeningStudioId === studio.id
  const meta = STATUS_META[d.status]

  return (
    <Card
      role="button"
      tabIndex={0}
      onClick={onOpen}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onOpen()
        }
      }}
      aria-label={`${studio.name}, ${meta.label}`}
      className={`p-4 cursor-pointer hover:shadow-md focus-visible:outline-2 focus-visible:outline-blue-600 ${meta.border} ${
        d.status === 'perlu_perhatian' ? 'ring-2 ring-amber-200' : ''
      } ${listening ? 'ring-2 ring-[#0066FF]/40' : ''}`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="text-sm font-bold text-slate-900 truncate">{studio.name}</h3>
          <p className="text-[11px] text-slate-400 mt-0.5 min-h-4">{d.reason ?? ' '}</p>
        </div>
        <StatusBadge derived={d} />
      </div>

      <div className="mt-3">
        {d.status === 'tidak_terhubung' ? (
          <div className="flex items-center justify-center h-[3.25rem] rounded-lg border border-dashed border-rose-200 bg-rose-50/50 text-xs text-rose-600">
            Tidak ada data dari Power Core
          </div>
        ) : (
          <LevelMeter left={runtime.levelL} right={runtime.levelR} frozen={frozen} />
        )}
      </div>

      <div className="mt-3 flex items-center justify-between gap-2">
        <div className="text-xs text-slate-500">
          {d.status === 'tidak_terhubung' ? (
            <>Pembaruan terakhir {formatClock(runtime.signals.lastUpdateMs)}</>
          ) : (
            <>
              <span className="font-semibold text-slate-700">{runtime.signals.activeChannels}</span> channel aktif
              {d.stale && <span className="text-amber-600"> · terakhir {formatClock(runtime.signals.lastUpdateMs)}</span>}
            </>
          )}
        </div>
        <ListenButton studioId={studio.id} />
      </div>
    </Card>
  )
}
