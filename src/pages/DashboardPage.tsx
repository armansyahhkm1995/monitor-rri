import React from 'react'
import { MonitorPlay, Radio } from 'lucide-react'
import { Button } from '../components/ui/button'
import { Card } from '../components/ui/card'
import { Badge } from '../components/ui/badge'
import { StudioCard } from '../components/studio/StudioCard'
import { STATUS_META } from '../components/studio/StatusBadge'
import { useApp } from '../context/AppContext'
import { countByView, type RoomView } from '../lib/lawo'

const SUMMARY: RoomView[] = ['aktif', 'siaga', 'perlu_perhatian', 'tidak_terhubung']

export const DashboardPage: React.FC = () => {
  const { feed, rooms, appUp, openRoom, setCurrentPage, attention } = useApp()
  const counts = countByView(rooms)
  const stale = !appUp

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#1866EF] tracking-tight">Dashboard Monitoring Studio</h1>
          <p className="text-sm text-slate-500 mt-1">Kondisi audio studio siaran RRI Jakarta, dibaca dari Lawo VisTool.</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="text-slate-500">Perkiraan dari VisTool</Badge>
          <Button variant="outline" size="sm" onClick={() => setCurrentPage('wall')}>
            <MonitorPlay className="w-3.5 h-3.5 mr-1.5" />
            Mode Wall
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {SUMMARY.map((st) => {
          const m = STATUS_META[st]
          const Icon = m.icon
          return (
            <Card key={st} className="p-4">
              <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                <Icon className="w-3.5 h-3.5" />
                {m.label}
              </div>
              <div className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">{feed ? counts[st] : '–'}</div>
              <div className="text-xs text-slate-500">ruangan</div>
            </Card>
          )
        })}
      </div>

      {feed === null ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4" aria-busy="true">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-36 rounded-xl border border-slate-200 bg-white animate-pulse" />
          ))}
        </div>
      ) : rooms.length === 0 ? (
        <Card className="p-10 text-center">
          <Radio className="w-8 h-8 mx-auto text-slate-300" />
          <p className="mt-3 text-sm font-semibold text-slate-700">Belum ada ruangan yang dibaca</p>
          <p className="mt-1 text-xs text-slate-500">Aplikasi PoCo Monitor belum mengirim daftar ruangan.</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {rooms.map((r) => (
            <StudioCard key={r.id} room={r} stale={stale} onOpen={() => openRoom(r.id)} />
          ))}
        </div>
      )}

      <Card className="p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900">Perlu perhatian</h2>
          <button onClick={() => setCurrentPage('kesehatan')} className="text-xs font-medium text-[#1866EF] hover:underline">
            Kesehatan perangkat
          </button>
        </div>
        {attention.length === 0 ? (
          <p className="mt-3 text-xs text-slate-500">Tidak ada hal yang perlu diperhatikan.</p>
        ) : (
          <ul className="mt-3 divide-y divide-slate-100">
            {attention.slice(0, 6).map((a) => (
              <li key={a.id} className="py-2 flex items-center justify-between gap-3 text-xs">
                <span className="font-medium text-slate-800 shrink-0">{a.title}</span>
                <span className="text-slate-500 truncate">{a.text}</span>
                <Badge variant={a.level === 'kritis' ? 'destructive' : 'warning'}>{a.level === 'kritis' ? 'Kritis' : 'Peringatan'}</Badge>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  )
}
