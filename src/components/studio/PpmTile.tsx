import React from 'react'
import { hasAudio, type Meter } from '../../lib/pantauan'
import { meterPercent, meterTone } from '../../lib/meter'

const TONE = { ok: 'bg-emerald-500', warn: 'bg-amber-400', hot: 'bg-rose-500' }

const Bar: React.FC<{ db: number | null; label: string }> = ({ db, label }) => (
  <div className="h-1.5 overflow-hidden rounded-full bg-slate-100" role="meter" aria-label={`Level ${label}`} aria-valuemin={-60} aria-valuemax={0} aria-valuenow={db ?? -60}>
    <div className={`h-full rounded-full transition-[width] duration-150 ${db === null ? '' : TONE[meterTone(db)]}`} style={{ width: `${meterPercent(db)}%` }} />
  </div>
)

/** Satu meter PPM jalur transmisi: nama, dua batang L/R, dan keterangan teks (status tidak hanya lewat warna). */
export const PpmTile: React.FC<{ meter: Meter; stale: boolean }> = ({ meter, stale }) => {
  const quiet = !hasAudio(meter)
  const detail = quiet ? 'hening' : `${Math.max(meter.left ?? -Infinity, meter.right ?? -Infinity).toFixed(1)} dB${meter.loudness === null ? '' : ` · ${meter.loudness.toFixed(1)} LUFS`}`
  return (
    <div className={`rounded-lg border p-2.5 ${quiet ? 'border-dashed border-slate-200 bg-slate-50/60' : 'border-slate-200'} ${stale ? 'opacity-60' : ''}`}>
      <div className={`truncate text-xs font-semibold ${quiet ? 'text-slate-500' : 'text-slate-800'}`} title={meter.name}>{meter.name}</div>
      <div className="mt-1.5 space-y-0.5">
        <Bar db={quiet ? null : meter.left} label="L" />
        <Bar db={quiet ? null : meter.right} label="R" />
      </div>
      <div className={`mt-1 text-[11px] tabular-nums ${quiet ? 'text-slate-400' : 'text-slate-600'}`}>{detail}</div>
    </div>
  )
}
