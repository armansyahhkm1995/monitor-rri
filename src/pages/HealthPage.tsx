import React from 'react'
import { Card } from '../components/ui/card'
import { Badge } from '../components/ui/badge'
import { useApp } from '../context/AppContext'
import { DANTE_DEVICES } from '../data/mockData'
import { computeSourceHealth, type HealthLevel } from '../lib/health'

const LEVEL: Record<HealthLevel, { label: string; variant: 'success' | 'warning' | 'destructive' | 'outline' }> = {
  ok: { label: 'Normal', variant: 'success' },
  sebagian: { label: 'Sebagian terdampak', variant: 'warning' },
  gagal: { label: 'Gagal', variant: 'destructive' },
  tidak_diketahui: { label: 'Tidak diketahui', variant: 'outline' },
}

export const HealthPage: React.FC = () => {
  const { studios, runtimes, serverUp, danteUp } = useApp()
  const h = computeSourceHealth(studios, runtimes, serverUp)
  const names = Object.fromEntries(studios.map((s) => [s.id, s.name]))
  const sources = [
    { name: 'Server Monitor', desc: 'Backend yang mengumpulkan data dan meneruskannya ke dashboard.', item: h.server },
    { name: 'Ember+ (Power Core)', desc: 'Status channel dan fader dari mixer Lawo.', item: h.ember },
    { name: 'Audio stream (AES67)', desc: 'Sumber level audio dan dengar langsung.', item: h.audio },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-[#1866EF] tracking-tight">Kesehatan Sistem</h1>
        <p className="text-sm text-slate-500 mt-1">Kondisi sumber data yang dipakai dashboard ini.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {sources.map((s) => (
          <Card key={s.name} className="p-5">
            <div className="flex items-start justify-between gap-2">
              <h2 className="text-sm font-bold text-slate-900">{s.name}</h2>
              <Badge variant={LEVEL[s.item.level].variant}>{LEVEL[s.item.level].label}</Badge>
            </div>
            <p className="text-xs text-slate-500 mt-2">{s.desc}</p>
            {s.item.affected.length > 0 && (
              <p className="text-xs text-amber-700 mt-2">Terdampak: {s.item.affected.map((id) => names[id] ?? id).join(', ')}</p>
            )}
          </Card>
        ))}
      </div>

      <Card className="p-5">
        <div className="flex items-center justify-between gap-2 mb-1">
          <h2 className="text-sm font-bold text-slate-900">Jaringan audio Dante</h2>
          <Badge variant={danteUp ? 'success' : 'outline'}>{danteUp ? 'Terhubung' : 'Tidak tersedia'}</Badge>
        </div>
        <p className="text-xs text-slate-500 mb-4">
          Informasi perangkat dari Dante Managed API (simulasi). Status ini tidak memengaruhi status studio pada dashboard.
        </p>
        {!danteUp ? (
          <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-xs text-slate-500">
            Data Dante tidak tersedia. Dashboard studio tetap berjalan dari Ember+ dan audio stream.
          </div>
        ) : (
          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="w-full text-xs">
              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  <th className="text-left font-semibold px-4 py-2.5">Perangkat</th>
                  <th className="text-left font-semibold px-4 py-2.5">Studio</th>
                  <th className="text-left font-semibold px-4 py-2.5">Clocking</th>
                  <th className="text-left font-semibold px-4 py-2.5">Koneksi</th>
                  <th className="text-right font-semibold px-4 py-2.5">Latensi</th>
                  <th className="text-left font-semibold px-4 py-2.5">Subscription</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {DANTE_DEVICES.map((d) => (
                  <tr key={d.id}>
                    <td className="px-4 py-2.5 font-medium text-slate-800">{d.name}</td>
                    <td className="px-4 py-2.5 text-slate-600">{d.studio}</td>
                    <td className="px-4 py-2.5"><Badge variant="success">{d.clocking}</Badge></td>
                    <td className="px-4 py-2.5"><Badge variant="success">{d.connectivity}</Badge></td>
                    <td className="px-4 py-2.5 text-right tabular-nums text-slate-600">{d.latencyMs} ms</td>
                    <td className="px-4 py-2.5"><Badge variant="success">{d.subscriptions}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  )
}
