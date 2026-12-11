import React, { useEffect, useMemo } from 'react'
import { Maximize2, Radio, X } from 'lucide-react'
import { Button } from '../components/ui/button'
import { Card } from '../components/ui/card'
import { StudioTile } from '../components/studio/StudioTile'
import { STATUS_META } from '../components/studio/StatusBadge'
import { useApp } from '../context/AppContext'
import { countByView, sortByUrgency, type RoomView } from '../lib/lawo'

const SUMMARY: RoomView[] = ['aktif', 'siaga', 'perlu_perhatian', 'tidak_terhubung']

export const StudioPage: React.FC = () => {
  const { feed, rooms, appUp, wall, setWall } = useApp()
  const counts = countByView(rooms)
  const sorted = useMemo(() => sortByUrgency(rooms), [rooms])
  const stale = !appUp

  // Esc keluar dari layar penuh; peramban juga keluar dari layar penuh sendiri dengan Esc
  useEffect(() => {
    if (!wall) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setWall(false)
    }
    // Peramban yang keluar dari layar penuh dengan Esc tidak selalu mengirim keydown ke halaman
    const onFs = () => {
      if (!document.fullscreenElement) setWall(false)
    }
    window.addEventListener('keydown', onKey)
    document.addEventListener('fullscreenchange', onFs)
    return () => {
      window.removeEventListener('keydown', onKey)
      document.removeEventListener('fullscreenchange', onFs)
    }
  }, [wall, setWall])

  const enterWall = () => {
    setWall(true)
    document.documentElement.requestFullscreen?.().catch(() => undefined)
  }
  const exitWall = () => {
    setWall(false)
    if (document.fullscreenElement) void document.exitFullscreen?.()
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 w-full sm:w-auto sm:flex-1 min-w-0">
          {SUMMARY.map((st) => {
            const m = STATUS_META[st]
            const Icon = m.icon
            return (
              <div key={st} className="flex items-center gap-2.5 rounded-lg border border-slate-200 bg-white px-3 py-2">
                <Icon className="w-4 h-4 text-slate-400 shrink-0" aria-hidden />
                <span className="text-xl font-bold text-slate-900 tabular-nums leading-none">{feed ? counts[st] : '–'}</span>
                <span className="text-xs font-medium text-slate-500">{m.label}</span>
              </div>
            )
          })}
        </div>
        {wall ? (
          <Button variant="outline" size="sm" onClick={exitWall}>
            <X className="w-3.5 h-3.5 mr-1.5" /> Keluar (Esc)
          </Button>
        ) : (
          <Button variant="outline" size="sm" onClick={enterWall}>
            <Maximize2 className="w-3.5 h-3.5 mr-1.5" /> Layar penuh
          </Button>
        )}
      </div>

      {feed === null ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5" aria-busy="true">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-56 rounded-2xl border border-slate-200 bg-white animate-pulse" />
          ))}
        </div>
      ) : rooms.length === 0 ? (
        <Card className="p-10 text-center">
          <Radio className="w-8 h-8 mx-auto text-slate-300" />
          <p className="mt-3 text-sm font-semibold text-slate-700">Belum ada ruangan yang dibaca</p>
          <p className="mt-1 text-xs text-slate-500">Aplikasi PoCo Monitor belum mengirim daftar ruangan.</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-5">
          {sorted.map((r) => (
            <StudioTile key={r.id} room={r} stale={stale} reason={feed.reason} />
          ))}
        </div>
      )}

      <p className="text-xs text-slate-400">
        Sumber data: Lawo Power Core dan VisTool. Level audio adalah perkiraan dari pembacaan layar. “Aktif” berarti ada audio di atas ambang
        (termasuk siaran otomatis), bukan berarti ada orang di studio.
      </p>
    </div>
  )
}
