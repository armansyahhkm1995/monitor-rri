import React from 'react'
import { useApp } from '../../context/AppContext'

type Level = 'ok' | 'gagal' | 'belum'
const STYLE: Record<Level, { dot: string; text: string; label: string }> = {
  ok: { dot: 'bg-emerald-500', text: 'text-slate-700', label: 'Normal' },
  gagal: { dot: 'bg-rose-500', text: 'text-rose-700', label: 'Bermasalah' },
  belum: { dot: 'bg-slate-300', text: 'text-slate-400', label: 'Belum ada data' },
}

const Item: React.FC<{ name: string; level: Level; hint: string }> = ({ name, level, hint }) => {
  const s = STYLE[level]
  return (
    <span className={`inline-flex items-center gap-1.5 text-[11px] font-medium ${s.text}`} title={`${name}: ${s.label}. ${hint}`}>
      <span className={`w-2 h-2 rounded-full ${s.dot}`} aria-hidden="true" />
      {name}
      <span className="sr-only">{s.label}</span>
    </span>
  )
}

// Tiga sumber: aplikasi PoCo Monitor, perangkat PoCo, dan pembacaan VisTool
export const SourceStrip: React.FC = () => {
  const { feed, rooms, appUp, health } = useApp()
  const app: Level = feed === null ? (appUp ? 'belum' : 'gagal') : appUp ? 'ok' : 'gagal'
  const poco: Level = health === null ? 'belum' : health.online ? 'ok' : 'gagal'
  const vis: Level = feed === null ? 'belum' : rooms.some((r) => r.status !== 'tidak_diketahui') ? 'ok' : 'gagal'
  return (
    <div className="flex items-center gap-3 px-3 py-1.5 rounded-full border border-slate-200 bg-slate-50" aria-label="Status sumber data">
      <Item name="Aplikasi" level={app} hint="PoCo Monitor yang mengumpulkan data." />
      <Item name="PoCo" level={poco} hint="Data perangkat Lawo Power Core." />
      <Item name="VisTool" level={vis} hint="Pembacaan level audio dari layar VisTool." />
    </div>
  )
}
