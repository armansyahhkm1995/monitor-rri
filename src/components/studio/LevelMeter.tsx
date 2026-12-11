import React from 'react'
import { VolumeX } from 'lucide-react'
import { formatDb, meterPercent, meterTone } from '../../lib/meter'

const TONE_COLOR = { ok: 'bg-emerald-500', warn: 'bg-amber-400', hot: 'bg-rose-500' }

const Bar: React.FC<{ db: number | null; label: string; size: 'sm' | 'lg' }> = ({ db, label, size }) => (
  <div className="flex items-center gap-2">
    <span className="w-3 text-[10px] font-semibold text-slate-400">{label}</span>
    <div
      className={`flex-1 rounded-full bg-slate-100 overflow-hidden ${size === 'lg' ? 'h-3.5' : 'h-2'}`}
      role="meter"
      aria-label={`Level ${label}`}
      aria-valuemin={-60}
      aria-valuemax={0}
      aria-valuenow={db ?? -60}
    >
      <div
        className={`h-full rounded-full transition-[width] duration-150 ${db === null ? '' : TONE_COLOR[meterTone(db)]}`}
        style={{ width: `${meterPercent(db)}%` }}
      />
    </div>
    <span className={`w-16 text-right tabular-nums text-slate-500 ${size === 'lg' ? 'text-xs' : 'text-[11px]'}`}>{formatDb(db)}</span>
  </div>
)

export const LevelMeter: React.FC<{
  left: number | null
  right: number | null
  frozen?: boolean
  size?: 'sm' | 'lg'
  emptyLabel?: string
}> = ({ left, right, frozen = false, size = 'sm', emptyLabel = 'Audio tidak tersedia' }) => {
  if (left === null && right === null) {
    return (
      <div className={`flex items-center justify-center gap-2 rounded-lg border border-dashed border-slate-200 bg-slate-50 text-xs text-slate-500 ${size === 'lg' ? 'h-24' : 'h-[3.25rem]'}`}>
        <VolumeX className="w-4 h-4" />
        {emptyLabel}
      </div>
    )
  }
  return (
    <div className={`space-y-1.5 ${frozen ? 'opacity-50 grayscale' : ''}`}>
      <Bar db={left} label="L" size={size} />
      <Bar db={right} label="R" size={size} />
    </div>
  )
}
