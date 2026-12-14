import React, { useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import { Badge } from '../components/ui/badge'
import { Card } from '../components/ui/card'
import { Input } from '../components/ui/input'
import { Button } from '../components/ui/button'
import { JalurCard } from '../components/studio/JalurCard'
import { useApp } from '../context/AppContext'
import { filterRoutes, hasAudio, LINE_GROUPS, lineGroup, splitLines, summarizeRoutes } from '../lib/pantauan'

const PREVIEW_ROWS = 10

const Unavailable: React.FC<{ what: string }> = ({ what }) => (
  <Card className="p-10 text-center text-sm text-slate-500">
    {what} belum tersedia dari sumber data ini.
  </Card>
)

export const TransmisiPage: React.FC = () => {
  const { pantauan, appUp } = useApp()
  const [query, setQuery] = useState('')
  const [showAll, setShowAll] = useState(false)
  const routes = useMemo(() => filterRoutes(pantauan?.routes ?? [], query), [pantauan, query])
  const summary = useMemo(() => summarizeRoutes(pantauan?.routes ?? []), [pantauan])

  if (pantauan === null) return <Unavailable what="Data jalur transmisi" />
  if (pantauan.meters.length === 0 && pantauan.routes.length === 0)
    return <Card className="p-10 text-center text-sm text-slate-500">Pembacaan layar VisTool sedang tidak tersedia, jadi jalur transmisi belum bisa ditampilkan.</Card>

  const { audio, quiet } = splitLines(pantauan.meters)
  const lines = [...audio, ...quiet]
  const rows = showAll || query ? routes : routes.slice(0, PREVIEW_ROWS)

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#1866EF] tracking-tight">Jalur Transmisi</h1>
          <p className="text-sm text-slate-500 mt-1">Level audio di jalur menuju pemancar, DAB+, dan satelit. Dibaca dari layar VisTool.</p>
        </div>
        <div className="flex gap-2">
          <Badge variant="success">{audio.length} bersuara</Badge>
          <Badge variant="outline">{quiet.length} tidak ada audio</Badge>
        </div>
      </div>

      {LINE_GROUPS.map((g) => {
        const items = lines.filter((m) => lineGroup(m.name) === g)
        if (items.length === 0) return null
        return (
          <section key={g} aria-label={g}>
            <h2 className="text-sm font-bold text-slate-900 mb-2.5">
              {g} <span className="font-normal text-slate-400">· {items.filter(hasAudio).length} dari {items.length} bersuara</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
              {items.map((m) => (
                <JalurCard key={m.name} meter={m} stale={!appUp} />
              ))}
            </div>
          </section>
        )
      })}

      <Card className="p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div>
            <h2 className="text-sm font-bold text-slate-900">Rute sumber ke tujuan</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {summary.total} rute
              {summary.unknown > 0 ? `, ${summary.unknown} dengan sumber tidak dikenali` : ', semua sumber dikenali'}. Hanya untuk dilihat.
            </p>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" aria-hidden />
            <Input aria-label="Cari rute" placeholder="Cari tujuan atau sumber" className="pl-9" value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="text-left text-slate-400">
                <th className="py-2 pr-4 font-medium">Tujuan</th>
                <th className="py-2 pr-4 font-medium">Sumber</th>
                <th className="py-2 font-medium">Kelompok</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.length === 0 && (
                <tr>
                  <td colSpan={3} className="py-4 text-slate-500">Tidak ada rute yang cocok.</td>
                </tr>
              )}
              {rows.map((r) => (
                <tr key={`${r.group}-${r.destination}`} className={r.source === null ? 'bg-amber-50/60' : ''}>
                  <td className="py-2 pr-4 text-slate-800">{r.destination}</td>
                  <td className="py-2 pr-4 text-slate-700">
                    {r.source ?? <Badge variant="warning">Tidak dikenali</Badge>}
                  </td>
                  <td className="py-2 text-slate-500 whitespace-nowrap">{r.group}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {!query && routes.length > PREVIEW_ROWS && (
          <div className="mt-3">
            <Button variant="outline" size="sm" onClick={() => setShowAll((v) => !v)}>
              {showAll ? 'Tampilkan lebih sedikit' : `Tampilkan semua (${routes.length})`}
            </Button>
          </div>
        )}
      </Card>
    </div>
  )
}
