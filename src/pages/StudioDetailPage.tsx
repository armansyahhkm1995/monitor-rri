import React from 'react'
import { ArrowLeft } from 'lucide-react'
import { Button } from '../components/ui/button'
import { Card } from '../components/ui/card'
import { StatusBadge } from '../components/studio/StatusBadge'
import { LevelMeter } from '../components/studio/LevelMeter'
import { useApp } from '../context/AppContext'
import { formatDuration } from '../lib/utils'
import { DEFAULT_SILENCE_SECONDS } from '../lib/lawo'

export const StudioDetailPage: React.FC = () => {
  const { rooms, feed, appUp, selectedRoomId, setCurrentPage } = useApp()
  const room = rooms.find((r) => r.id === selectedRoomId)
  const back = (
    <Button variant="outline" size="sm" onClick={() => setCurrentPage('dashboard')}>
      <ArrowLeft className="w-3.5 h-3.5 mr-1.5" />
      Kembali ke Dashboard
    </Button>
  )

  if (!room)
    return (
      <div className="space-y-4">
        {back}
        <Card className="p-10 text-center text-sm text-slate-500">Ruangan tidak ditemukan atau belum terbaca.</Card>
      </div>
    )

  const unknown = room.view === 'tidak_terhubung'
  const alert = room.view === 'perlu_perhatian'
  return (
    <div className="space-y-6">
      {back}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl sm:text-2xl font-bold text-[#1866EF] tracking-tight">{room.name}</h1>
        <StatusBadge status={room.view} stale={!appUp} />
      </div>

      <Card className="p-5">
        <h2 className="text-sm font-bold text-slate-900 mb-4">Level audio</h2>
        {unknown ? (
          <div className="flex items-center justify-center h-24 rounded-lg border border-dashed border-amber-200 bg-amber-50/50 text-sm text-amber-700">
            Level tidak terbaca dari VisTool
          </div>
        ) : (
          <LevelMeter left={room.left} right={room.right} frozen={!appUp} size="lg" emptyLabel={alert ? 'Hening' : 'Tidak ada audio'} />
        )}
        <dl className="mt-5 grid grid-cols-[max-content_1fr] gap-x-6 gap-y-2 text-xs">
          <dt className="text-slate-400">Lama di status ini</dt>
          <dd className="text-slate-700 tabular-nums">{unknown ? '–' : formatDuration(room.elapsedMs)}</dd>
          <dt className="text-slate-400">Ambang aktif</dt>
          <dd className="text-slate-700 tabular-nums">{feed?.threshold != null ? `${feed.threshold} dB` : '–'}</dd>
          {unknown && feed?.reason && (
            <>
              <dt className="text-slate-400">Penyebab</dt>
              <dd className="text-slate-700">{feed.reason}</dd>
            </>
          )}
        </dl>
      </Card>

      <p className="text-xs text-slate-500">
        “Aktif” berarti ada audio di atas ambang (termasuk siaran otomatis), bukan berarti ada orang di studio. “Siaga” berarti tidak ada audio.
        “Perlu perhatian” berarti studio yang tadinya aktif hening selama {DEFAULT_SILENCE_SECONDS} detik atau lebih (dihitung sejak halaman ini dibuka).
        Nilai dB adalah perkiraan dari tinggi batang meter di VisTool, bukan nilai resmi.
      </p>
    </div>
  )
}
