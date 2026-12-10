import React, { useEffect } from 'react'
import { X, Maximize2 } from 'lucide-react'
import { Button } from '../components/ui/button'
import { StatusBadge, STATUS_META } from '../components/studio/StatusBadge'
import { LevelMeter } from '../components/studio/LevelMeter'
import { SourceStrip } from '../components/common/SourceStrip'
import { SystemBanner } from '../components/common/SystemBanner'
import { useApp } from '../context/AppContext'
import { formatClock } from '../lib/utils'

export const WallPage: React.FC = () => {
  const { studios, runtimes, setCurrentPage, lastServerUpdate } = useApp()
  const enabled = studios.filter((s) => s.enabled)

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
      <div className="px-6 py-3 bg-white border-b border-slate-200 flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <h1 className="text-lg font-bold text-[#1866EF]">Monitoring Studio RRI</h1>
          <SourceStrip />
        </div>
        <div className="flex items-center gap-3">
          <span className="text-lg font-semibold tabular-nums text-slate-700">{formatClock(lastServerUpdate)} WIB</span>
          <Button variant="outline" size="sm" onClick={fullscreen} aria-label="Layar penuh">
            <Maximize2 className="w-3.5 h-3.5" />
          </Button>
          <Button variant="outline" size="sm" onClick={() => setCurrentPage('dashboard')}>
            <X className="w-3.5 h-3.5 mr-1.5" /> Keluar (Esc)
          </Button>
        </div>
      </div>

      <div className="flex-1 p-6 overflow-auto">
        <div className="grid gap-5 h-full auto-rows-fr grid-cols-1 md:grid-cols-2 xl:grid-cols-3">
          {enabled.map((s) => {
            const rt = runtimes[s.id]
            if (!rt) return <div key={s.id} className="rounded-2xl border border-slate-200 bg-white animate-pulse" />
            const d = rt.derived
            const meta = STATUS_META[d.status]
            return (
              <div key={s.id} className={`rounded-2xl border-2 bg-white p-6 flex flex-col justify-between ${meta.border} ${d.status === 'perlu_perhatian' ? 'ring-4 ring-amber-200' : ''}`}>
                <div className="flex items-start justify-between gap-3">
                  <h2 className="text-3xl font-bold text-slate-900">{s.name}</h2>
                  <div className="scale-125 origin-top-right">
                    <StatusBadge derived={d} />
                  </div>
                </div>
                <div className="my-4">
                  {d.status === 'tidak_terhubung' ? (
                    <div className="flex items-center justify-center h-24 rounded-lg border border-dashed border-rose-200 bg-rose-50/50 text-sm text-rose-600">
                      Tidak ada data dari Power Core
                    </div>
                  ) : (
                    <LevelMeter left={rt.levelL} right={rt.levelR} frozen={d.stale} size="lg" />
                  )}
                </div>
                <div className="text-base text-slate-600">
                  <span className="font-bold text-slate-900 text-xl tabular-nums">{rt.signals.activeChannels}</span> channel aktif
                  {d.reason && <span className="block text-sm text-slate-500 mt-0.5">{d.reason}</span>}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
