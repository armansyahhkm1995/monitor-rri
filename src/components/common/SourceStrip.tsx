import React from 'react'
import { useApp } from '../../context/AppContext'
import { computeSourceHealth, type HealthLevel, type SourceHealthItem } from '../../lib/health'

const LEVEL_STYLE: Record<HealthLevel, { dot: string; text: string; label: string }> = {
  ok: { dot: 'bg-emerald-500', text: 'text-slate-700', label: 'Normal' },
  sebagian: { dot: 'bg-amber-500', text: 'text-amber-700', label: 'Sebagian' },
  gagal: { dot: 'bg-rose-500', text: 'text-rose-700', label: 'Gagal' },
  tidak_diketahui: { dot: 'bg-slate-300', text: 'text-slate-400', label: 'Tidak diketahui' },
}

const Item: React.FC<{ name: string; item: SourceHealthItem; names: Record<string, string> }> = ({ name, item, names }) => {
  const s = LEVEL_STYLE[item.level]
  const detail = item.affected.length ? ` — terdampak: ${item.affected.map((id) => names[id] ?? id).join(', ')}` : ''
  return (
    <span
      className={`inline-flex items-center gap-1.5 text-[11px] font-medium ${s.text}`}
      title={`${name}: ${s.label}${detail}`}
    >
      <span className={`w-2 h-2 rounded-full ${s.dot}`} aria-hidden="true" />
      {name}
      <span className="sr-only">{s.label}</span>
    </span>
  )
}

export const SourceStrip: React.FC = () => {
  const { studios, runtimes, serverUp } = useApp()
  const h = computeSourceHealth(studios, runtimes, serverUp)
  const names = Object.fromEntries(studios.map((s) => [s.id, s.name]))
  return (
    <div className="flex items-center gap-3 px-3 py-1.5 rounded-full border border-slate-200 bg-slate-50" aria-label="Status sumber data">
      <Item name="Ember+" item={h.ember} names={names} />
      <Item name="Audio" item={h.audio} names={names} />
      <Item name="Server" item={h.server} names={names} />
    </div>
  )
}
