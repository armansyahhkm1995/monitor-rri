import React, { useEffect } from 'react'
import { X, Maximize2 } from 'lucide-react'
import { Button } from '../components/ui/button'
import { StatusBadge, STATUS_META } from '../components/studio/StatusBadge'
import { LevelMeter } from '../components/studio/LevelMeter'
import { SystemBanner } from '../components/common/SystemBanner'
import { Toaster } from '../components/common/Toaster'
import { useApp } from '../context/AppContext'
import { formatClock, formatDuration } from '../lib/utils'

export const WallPage: React.FC = () => {
  const { rooms, feed, appUp, lastUpdateMs, setCurrentPage } = useApp()
  const stale = !appUp

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setCurrentPage('dashboard')
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [setCurrentPage])

  const fullscreen = () => {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => undefined)
    else document.exitFullscreen?.()
  }

  return (
    <div className="h-screen w-screen bg-slate-50 flex flex-col overflow-hidden">
      <SystemBanner />
      <Toaster />
      <div className="px-6 py-3 bg-white border-b border-slate-200 flex items-center justify-between gap-4">
        <h1 className="text-lg font-bold text-[#1866EF]">Monitoring Studio RRI</h1>
        <div className="flex items-center gap-3">
          <span className="text-lg font-semibold tabular-nums text-slate-700">{lastUpdateMs ? `${formatClock(lastUpdateMs)} WIB` : '–'}</span>
          <Button variant="outline" size="sm" onClick={fullscreen} aria-label="Layar penuh">
            <Maximize2 className="w-3.5 h-3.5" />
          </Button>
          <Button variant="outline" size="sm" onClick={() => setCurrentPage('dashboard')}>
            <X className="w-3.5 h-3.5 mr-1.5" /> Keluar (Esc)
          </Button>
        </div>
      </div>

      <div className="flex-1 p-6 overflow-auto">
        {feed === null ? (
          <div className="h-full grid place-items-center text-slate-400 text-sm">Menunggu data dari PoCo Monitor…</div>
        ) : (
          <div className="grid gap-5 h-full auto-rows-fr grid-cols-1 md:grid-cols-2 xl:grid-cols-3">
            {rooms.map((r) => {
              const meta = STATUS_META[r.view]
              const unknown = r.view === 'tidak_terhubung'
              const alert = r.view === 'perlu_perhatian'
              return (
                <div key={r.id} className={`rounded-2xl border-2 bg-white p-6 flex flex-col justify-between ${meta.border} ${unknown ? 'ring-4 ring-amber-200' : alert ? 'ring-4 ring-rose-200' : ''}`}>
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="text-3xl font-bold text-slate-900">{r.name}</h2>
                    <div className="scale-125 origin-top-right">
                      <StatusBadge status={r.view} stale={stale} />
                    </div>
                  </div>
                  <div className="my-4">
                    {unknown ? (
                      <div className="flex items-center justify-center h-24 rounded-lg border border-dashed border-amber-200 bg-amber-50/50 text-sm text-amber-700">
                        Level tidak terbaca dari VisTool
                      </div>
                    ) : (
                      <LevelMeter left={r.left} right={r.right} frozen={stale} size="lg" emptyLabel={alert ? 'Hening' : 'Tidak ada audio'} />
                    )}
                  </div>
                  <div className="text-base text-slate-600">
                    {unknown ? (
                      'Pembacaan tidak tersedia'
                    ) : (
                      <>
                        Selama <span className="font-bold text-slate-900 text-xl tabular-nums">{formatDuration(r.elapsedMs)}</span>
                      </>
                    )}
                    {unknown && feed.reason && <span className="block text-sm text-slate-500 mt-0.5">{feed.reason}</span>}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
