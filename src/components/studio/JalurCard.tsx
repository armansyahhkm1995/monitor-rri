import React from 'react'
import { Card } from '../ui/card'
import { LevelMeter } from './LevelMeter'
import { hasAudio, type Meter } from '../../lib/pantauan'

export const JalurCard: React.FC<{ meter: Meter; stale: boolean }> = ({ meter, stale }) => {
  const quiet = !hasAudio(meter)
  return (
    <Card className={`p-3.5 ${quiet ? 'border-dashed bg-slate-50/60' : ''}`}>
      <div className="flex items-baseline justify-between gap-2 mb-2">
        <h3 className={`text-sm font-semibold truncate ${quiet ? 'text-slate-500' : 'text-slate-900'}`}>{meter.name}</h3>
        <span className={`text-[11px] tabular-nums shrink-0 ${quiet || meter.loudness === null ? 'text-slate-400' : 'text-slate-600'}`}>
          {quiet || meter.loudness === null ? 'Hening' : `${meter.loudness.toFixed(1)} LUFS`}
        </span>
      </div>
      <LevelMeter left={quiet ? null : meter.left} right={quiet ? null : meter.right} frozen={stale} emptyLabel="Tidak ada audio" />
    </Card>
  )
}
