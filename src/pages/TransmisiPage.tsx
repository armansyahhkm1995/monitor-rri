import React, { useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import { Badge } from '../components/ui/badge'
import { Card } from '../components/ui/card'
import { Input } from '../components/ui/input'
import { PpmTile } from '../components/studio/PpmTile'
import { PcAlarmGrid } from '../components/common/PcAlarmGrid'
import { useApp } from '../context/AppContext'
import { useAuth } from '../context/AuthContext'
import { filterRoutes, groupRoutes, splitLines } from '../lib/pantauan'

const Unavailable: React.FC<{ what: string }> = ({ what }) => (
  <Card className="p-10 text-center text-sm text-slate-500">{what} belum tersedia dari sumber data ini.</Card>
)

export const TransmisiPage: React.FC = () => {
  const { pantauan, appUp } = useApp()
  const { can } = useAuth()
  const [query, setQuery] = useState('')
  const groups = useMemo(() => groupRoutes(filterRoutes(pantauan?.routes ?? [], query)), [pantauan, query])

  if (pantauan === null) return <Unavailable what="Data jalur transmisi" />
  if (pantauan.meters.length === 0 && pantauan.routes.length === 0)
    return <Card className="p-10 text-center text-sm text-slate-500">Pembacaan layar VisTool sedang tidak tersedia, jadi jalur transmisi belum bisa ditampilkan.</Card>

  const { audio, quiet } = splitLines(pantauan.meters)
  const lines = [...audio, ...quiet]
  const totalUnknown = pantauan.routes.filter((r) => r.source === null).length

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-[#1866EF] tracking-tight">Jalur Transmisi</h1>
        <p className="text-sm text-slate-500 mt-1">Level audio jalur ke pemancar, DAB+, dan satelit, serta rute sumber ke tujuan. Hanya untuk dilihat.</p>
      </div>

      {can('transmisi.ppm') && (
      <Card className="p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <h2 className="text-sm font-bold text-slate-900">PPM TX ({lines.length} meter)</h2>
          <div className="flex gap-2">
            <Badge variant="success">{audio.length} bersuara</Badge>
            <Badge variant="outline">{quiet.length} hening</Badge>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-2">
          {lines.map((m) => (
            <PpmTile key={m.name} meter={m} stale={!appUp} />
          ))}
        </div>
      </Card>
      )}

      {can('transmisi.rute') && (
      <section aria-label="Rute sumber ke tujuan" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-slate-500">
            {pantauan.routes.length} rute{totalUnknown > 0 ? `, ${totalUnknown} dengan sumber tidak dikenali` : ', semua sumber dikenali'}.
          </p>
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" aria-hidden />
            <Input aria-label="Cari rute" placeholder="Cari tujuan atau sumber" className="pl-9" value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
        </div>

        {groups.length === 0 && <Card className="p-6 text-center text-sm text-slate-500">Tidak ada rute yang cocok.</Card>}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch">
          {groups.map((g) => (
            <Card key={g.name} className="p-5 h-full">
              <div className="flex items-start justify-between gap-2">
                <h2 className="text-sm font-bold text-slate-900">Router: {g.name}</h2>
                {g.unknown > 0 && <Badge variant="warning">{g.unknown} tidak dikenali</Badge>}
              </div>
              <table className="mt-3 w-full text-xs">
                <thead>
                  <tr className="text-left text-slate-400">
                    <th className="py-2 pr-4 font-medium">Tujuan</th>
                    <th className="py-2 font-medium">Sumber</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {g.rows.map((r) => (
                    <tr key={r.destination} className={r.source === null ? 'bg-amber-50/60' : ''}>
                      <td className="py-2 pr-4 font-medium text-slate-800">{r.destination}</td>
                      <td className="py-2 text-slate-700">{r.source ?? <Badge variant="warning">Tidak dikenali</Badge>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
          ))}
        </div>
      </section>
      )}

      {can('transmisi.alarm_pc') && pantauan.alarms.length > 0 && <PcAlarmGrid alarms={pantauan.alarms} />}
    </div>
  )
}
