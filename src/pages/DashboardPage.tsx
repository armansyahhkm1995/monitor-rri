import React from 'react'
import { MonitorPlay, Radio } from 'lucide-react'
import { Button } from '../components/ui/button'
import { Card } from '../components/ui/card'
import { Badge } from '../components/ui/badge'
import { StudioCard } from '../components/studio/StudioCard'
import { STATUS_META } from '../components/studio/StatusBadge'
import { useApp } from '../context/AppContext'
import type { StudioStatus } from '../lib/status'
import { formatClock } from '../lib/utils'

const SUMMARY: StudioStatus[] = ['aktif', 'siaga', 'perlu_perhatian', 'tidak_terhubung']

export const DashboardPage: React.FC = () => {
  const { studios, runtimes, openStudio, setCurrentPage, alerts } = useApp()
  const enabled = studios.filter((s) => s.enabled)
  const ready = enabled.every((s) => runtimes[s.id])
  const counts = (st: StudioStatus) => enabled.filter((s) => runtimes[s.id]?.derived.status === st).length
  const openAlerts = alerts.filter((a) => !a.resolvedAt).slice(-5).reverse()

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#1866EF] tracking-tight">Dashboard Monitoring Studio</h1>
          <p className="text-sm text-slate-500 mt-1">Kondisi studio siaran RRI Jakarta secara real time.</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="text-slate-500">Data simulasi</Badge>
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
              <div className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">{ready ? counts(st) : '–'}</div>
              <div className="text-xs text-slate-500">studio</div>
            </Card>
          )
        })}
      </div>

      {enabled.length === 0 ? (
        <Card className="p-10 text-center">
          <Radio className="w-8 h-8 mx-auto text-slate-300" />
          <p className="mt-3 text-sm font-semibold text-slate-700">Belum ada studio yang aktif</p>
          <p className="mt-1 text-xs text-slate-500">Tambahkan atau aktifkan studio melalui menu Admin → Studio.</p>
          <Button size="sm" className="mt-4" onClick={() => setCurrentPage('studio_setting')}>
            Buka Pengaturan Studio
          </Button>
        </Card>
      ) : !ready ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4" aria-busy="true">
          {enabled.map((s) => (
            <div key={s.id} className="h-44 rounded-xl border border-slate-200 bg-white animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {enabled.map((s) => (
            <StudioCard key={s.id} studio={s} runtime={runtimes[s.id]} onOpen={() => openStudio(s.id)} />
          ))}
        </div>
      )}

      <Card className="p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900">Peringatan aktif</h2>
          <button onClick={() => setCurrentPage('peringatan')} className="text-xs font-medium text-[#1866EF] hover:underline">
            Lihat semua
          </button>
        </div>
        {openAlerts.length === 0 ? (
          <p className="mt-3 text-xs text-slate-500">Tidak ada peringatan aktif.</p>
        ) : (
          <ul className="mt-3 divide-y divide-slate-100">
            {openAlerts.map((a) => (
              <li key={a.id} className="py-2 flex items-center justify-between gap-3 text-xs">
                <span className="font-medium text-slate-800">{a.studioName}</span>
                <span className="text-slate-500 truncate">
                  {a.kind === 'hening' ? 'Hening saat channel aktif' : a.kind === 'stream_gagal' ? 'Stream audio gagal' : 'Ember+ terputus'}
                </span>
                <span className="text-slate-400 tabular-nums shrink-0">{formatClock(a.startedAt)}</span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  )
}
