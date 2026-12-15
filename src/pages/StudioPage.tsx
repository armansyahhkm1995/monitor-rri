import React, { useEffect, useMemo } from 'react'
import { Maximize2, Radio, X } from 'lucide-react'
import { Button } from '../components/ui/button'
import { EmptyState } from '../components/common/EmptyState'
import { ErrorState } from '../components/common/ErrorState'
import { Card } from '../components/ui/card'
import { StudioTile } from '../components/studio/StudioTile'
import { StatusSummary } from '../components/common/StatusSummary'
import { STATUS_META } from '../components/studio/StatusBadge'
import { useApp } from '../context/AppContext'
import { useAuth } from '../context/AuthContext'
import { countByView, sortByUrgency, type RoomView } from '../lib/lawo'
import { busesOf, splitLines } from '../lib/pantauan'
import { streamUrlFor } from '../lib/siaran'
import { useSiaran } from '../hooks/useSiaran'

const SUMMARY: RoomView[] = ['aktif', 'siaga', 'perlu_perhatian', 'tidak_terhubung']

export const StudioPage: React.FC = () => {
  const { feed, rooms, appUp, wall, setWall, overall, pantauan, connection } = useApp()
  const { can } = useAuth()
  const showSummary = can('studio.ringkasan')
  const showCards = can('studio.kartu')
  const showLoudness = can('studio.loudness')
  const canListen = can('studio.dengar')
  const { playingId, toggle } = useSiaran()
  const counts = countByView(rooms)
  const sorted = useMemo(() => sortByUrgency(rooms), [rooms])
  const stale = !appUp
  const lines = pantauan ? splitLines(pantauan.meters) : null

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
      {showSummary && <StatusSummary overall={overall} />}

      <div className="flex flex-wrap items-center justify-between gap-3">
        {showSummary ? (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 w-full sm:w-auto sm:flex-1 min-w-0">
          {SUMMARY.map((st) => {
            const m = STATUS_META[st]
            const Icon = m.icon
            return (
              <div key={st} className="flex items-center gap-2.5 rounded-lg border border-slate-200 bg-white px-3 py-2">
                <Icon className="w-4 h-4 text-slate-400 shrink-0" aria-hidden />
                <span className="text-xl font-bold text-slate-900 tabular-nums leading-none">{feed ? counts[st] : '–'}</span>
                <span className="leading-tight">
                  <span className="block text-xs font-semibold text-slate-700">{m.label}</span>
                  <span className="block text-[11px] text-slate-400">{m.hint}</span>
                </span>
              </div>
            )
          })}
        </div>
        ) : (
          <div />
        )}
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

      {!showCards ? null : feed === null && connection === 'usang' ? (
        <ErrorState code="offline" compact />
      ) : feed === null ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5" aria-busy="true">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-56 rounded-2xl border border-slate-200 bg-white animate-pulse" />
          ))}
        </div>
      ) : rooms.length === 0 ? (
        <Card>
          <EmptyState icon={Radio} title="Belum ada ruangan yang dibaca" description="Aplikasi PoCo Monitor belum mengirim daftar ruangan." />
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {sorted.map((r) => (
            <StudioTile
              key={r.id}
              room={r}
              stale={stale}
              reason={feed.reason}
              buses={showLoudness ? busesOf(pantauan?.meters ?? [], r.id) : []}
              onListen={canListen && streamUrlFor(r.id) ? () => toggle(r.id) : undefined}
              isListening={playingId === r.id}
            />
          ))}
        </div>
      )}

      {wall && lines && can('transmisi.ppm') && (
        <Card className="p-4">
          <h2 className="text-sm font-bold text-slate-900 mb-2.5">
            Jalur transmisi · {lines.audio.length} bersuara, {lines.quiet.length} tidak ada audio
          </h2>
          <ul className="flex flex-wrap gap-1.5">
            {[...lines.audio, ...lines.quiet].map((m) => {
              const quiet = lines.quiet.includes(m)
              return (
                <li key={m.name} className={`rounded-full border px-2.5 py-1 text-xs ${quiet ? 'border-dashed border-slate-300 text-slate-500 bg-slate-50' : 'border-emerald-200 text-emerald-800 bg-emerald-50/60'}`}>
                  {m.name}: {quiet ? 'hening' : 'ada audio'}
                </li>
              )
            })}
          </ul>
        </Card>
      )}

      <p className="text-xs text-slate-400">
        Sumber data: Lawo Power Core dan VisTool. Level audio adalah perkiraan dari pembacaan layar. “Aktif” berarti ada audio di atas ambang
        (termasuk siaran otomatis), bukan berarti ada orang di studio.
      </p>
    </div>
  )
}
