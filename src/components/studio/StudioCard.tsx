import React from 'react'
import { Card } from '../ui/card'
import { StatusBadge, STATUS_META } from './StatusBadge'
import { LevelMeter } from './LevelMeter'
import type { ViewRoom } from '../../lib/lawo'
import { formatDuration } from '../../lib/utils'

export const StudioCard: React.FC<{ room: ViewRoom; stale: boolean; onOpen: () => void }> = ({ room, stale, onOpen }) => {
  const meta = STATUS_META[room.view]
  const unknown = room.view === 'tidak_terhubung'
  const alert = room.view === 'perlu_perhatian'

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
      aria-label={`${room.name}, ${meta.label}`}
      className={`p-4 cursor-pointer hover:shadow-md focus-visible:outline-2 focus-visible:outline-blue-600 ${meta.border} ${
        unknown ? 'ring-2 ring-amber-200' : alert ? 'ring-2 ring-rose-200' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="text-sm font-bold text-slate-900 truncate">{room.name}</h3>
          <p className="text-[11px] text-slate-400 mt-0.5">
            {unknown ? 'Pembacaan tidak tersedia' : `Selama ${formatDuration(room.elapsedMs)}`}
          </p>
        </div>
        <StatusBadge status={room.view} stale={stale} />
      </div>

      <div className="mt-3">
        {unknown ? (
          <div className="flex items-center justify-center h-[3.25rem] rounded-lg border border-dashed border-amber-200 bg-amber-50/50 text-xs text-amber-700">
            Level tidak terbaca dari VisTool
          </div>
        ) : (
          <LevelMeter left={room.left} right={room.right} frozen={stale} emptyLabel={alert ? 'Hening' : 'Tidak ada audio'} />
        )}
      </div>
    </Card>
  )
}
