import React, { useMemo, useState } from 'react'
import { Download, Search } from 'lucide-react'
import { Badge } from '../components/ui/badge'
import { Button } from '../components/ui/button'
import { Card } from '../components/ui/card'
import { Input } from '../components/ui/input'
import { useApp, IS_DEMO } from '../context/AppContext'
import { downloadCsv, paginate } from '../lib/csv'
import { eventsCsv, filterEvents, STATUS_LABEL } from '../lib/riwayat'
import type { StudioStatus } from '../lib/lawo'
import { formatDateTime } from '../lib/utils'

const PAGE_SIZE = 10
const VARIANT: Record<StudioStatus, 'success' | 'outline' | 'warning'> = { aktif: 'success', tidak_aktif: 'outline', tidak_diketahui: 'warning' }

export const RiwayatPage: React.FC = () => {
  const { events } = useApp()
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)
  const filtered = useMemo(() => filterEvents(events, query), [events, query])
  const { items, page: current, pages } = paginate(filtered, page, PAGE_SIZE)

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#1866EF] tracking-tight">Riwayat Status Studio</h1>
          <p className="text-sm text-slate-500 mt-1">
            {IS_DEMO ? 'Data contoh: satu malam dengan studio tutup siaran dan gangguan baca.' : 'Dicatat sejak halaman ini dibuka. Riwayat jangka panjang belum tersedia dari sumber data ini.'}
          </p>
        </div>
        <Button variant="outline" size="sm" disabled={filtered.length === 0} onClick={() => downloadCsv('riwayat-status-studio.csv', eventsCsv(filtered))}>
          <Download className="w-3.5 h-3.5 mr-1.5" /> Unduh CSV
        </Button>
      </div>

      <Card className="p-5">
        <div className="relative w-full sm:w-72 mb-4">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" aria-hidden />
          <Input
            aria-label="Cari studio"
            placeholder="Cari studio"
            className="pl-9"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setPage(1)
            }}
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="text-left text-slate-400">
                <th className="py-2 pr-4 font-medium whitespace-nowrap">Waktu (WIB)</th>
                <th className="py-2 pr-4 font-medium">Studio</th>
                <th className="py-2 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.length === 0 && (
                <tr>
                  <td colSpan={3} className="py-4 text-slate-500">Belum ada perubahan status yang tercatat.</td>
                </tr>
              )}
              {items.map((e) => (
                <tr key={`${e.tMs}-${e.studio}`} className="text-slate-700">
                  <td className="py-2 pr-4 tabular-nums whitespace-nowrap">{formatDateTime(e.tMs)}</td>
                  <td className="py-2 pr-4 font-medium text-slate-900">{e.studio}</td>
                  <td className="py-2"><Badge variant={VARIANT[e.status]}>{STATUS_LABEL[e.status]}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
          <span>
            {filtered.length} data · halaman {current} dari {pages}
          </span>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" disabled={current <= 1} onClick={() => setPage(current - 1)}>Sebelumnya</Button>
            <Button variant="outline" size="sm" disabled={current >= pages} onClick={() => setPage(current + 1)}>Berikutnya</Button>
          </div>
        </div>
      </Card>
    </div>
  )
}
