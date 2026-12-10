import React from 'react'
import { ArrowLeft } from 'lucide-react'
import { Button } from '../components/ui/button'
import { Card } from '../components/ui/card'
import { StatusBadge } from '../components/studio/StatusBadge'
import { LevelMeter } from '../components/studio/LevelMeter'
import { ListenButton } from '../components/studio/ListenButton'
import { ChannelTable } from '../components/studio/ChannelTable'
import { useApp } from '../context/AppContext'
import { STATUS_META } from '../components/studio/StatusBadge'
import { formatClock, formatDateTime } from '../lib/utils'

export const StudioDetailPage: React.FC = () => {
  const { studios, runtimes, selectedStudioId, setCurrentPage, events, listeningStudioId } = useApp()
  const studio = studios.find((s) => s.id === selectedStudioId)
  const rt = studio ? runtimes[studio.id] : undefined

  if (!studio) {
    return (
      <Card className="p-10 text-center">
        <p className="text-sm font-semibold text-slate-700">Studio tidak ditemukan</p>
        <p className="mt-1 text-xs text-slate-500">Studio ini mungkin sudah dihapus.</p>
        <Button size="sm" className="mt-4" onClick={() => setCurrentPage('dashboard')}>
          Kembali ke Dashboard
        </Button>
      </Card>
    )
  }
  if (!rt) return <div className="h-64 rounded-xl border border-slate-200 bg-white animate-pulse" aria-busy="true" />

  const d = rt.derived
  const frozen = d.stale || d.status === 'tidak_terhubung'
  const own = events.filter((e) => e.studioId === studio.id).slice(0, 5)
  const streamText = rt.signals.streamAvailable && rt.signals.emberConnected ? 'Tersedia' : 'Tidak tersedia'

  return (
    <div className="space-y-6">
      <button
        onClick={() => setCurrentPage('dashboard')}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-800"
      >
        <ArrowLeft className="w-3.5 h-3.5" /> Kembali ke Dashboard
      </button>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#1866EF] tracking-tight">{studio.name}</h1>
          <p className="text-xs text-slate-500 mt-1">Diperbarui {formatClock(rt.signals.lastUpdateMs)} WIB · Ember+ {studio.emberPath}</p>
        </div>
        <StatusBadge derived={d} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="p-5 lg:col-span-2">
          <h2 className="text-sm font-bold text-slate-900 mb-4">Level audio</h2>
          {d.status === 'tidak_terhubung' ? (
            <div className="flex items-center justify-center h-24 rounded-lg border border-dashed border-rose-200 bg-rose-50/50 text-xs text-rose-600">
              Tidak ada data dari Power Core
            </div>
          ) : (
            <LevelMeter left={rt.levelL} right={rt.levelR} frozen={frozen} size="lg" />
          )}
          <p className="mt-3 text-[11px] text-slate-400">Ambang hening: di bawah batas yang diatur pada menu Ambang Peringatan.</p>
        </Card>

        <Card className="p-5">
          <h2 className="text-sm font-bold text-slate-900 mb-4">Dengar langsung</h2>
          <div className="flex items-center gap-3">
            <ListenButton studioId={studio.id} size="default" />
            {listeningStudioId === studio.id && <span className="text-xs text-[#1866EF] font-medium">Sedang didengar</span>}
          </div>
          <dl className="mt-4 space-y-1.5 text-xs">
            <div className="flex justify-between">
              <dt className="text-slate-500">Status stream</dt>
              <dd className="font-medium text-slate-800">{streamText}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Status studio</dt>
              <dd className="font-medium text-slate-800">{STATUS_META[d.status].label}</dd>
            </div>
          </dl>
          <p className="mt-4 text-[11px] text-slate-400">Prototype: tombol ini hanya mengubah indikator, tidak mengeluarkan suara.</p>
        </Card>
      </div>

      <Card className="p-5">
        <h2 className="text-sm font-bold text-slate-900 mb-4">Channel</h2>
        <ChannelTable studio={studio} runtime={rt} />
      </Card>

      <Card className="p-5">
        <h2 className="text-sm font-bold text-slate-900 mb-3">Kejadian terakhir</h2>
        {own.length === 0 ? (
          <p className="text-xs text-slate-500">Belum ada perubahan status pada studio ini.</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {own.map((e) => (
              <li key={e.id} className="py-2 text-xs flex items-center justify-between gap-3">
                <span className="text-slate-700">
                  {STATUS_META[e.from as keyof typeof STATUS_META]?.label ?? e.from} → <span className="font-semibold">{STATUS_META[e.to as keyof typeof STATUS_META]?.label ?? e.to}</span>
                </span>
                <span className="text-slate-400 tabular-nums">{formatDateTime(e.at)}</span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  )
}
