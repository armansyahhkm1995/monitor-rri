import React, { useMemo, useState } from 'react'
import { Download, History, Search, SearchX } from 'lucide-react'
import { Badge } from '../components/ui/badge'
import { Button } from '../components/ui/button'
import { Card } from '../components/ui/card'
import { Input } from '../components/ui/input'
import { TablePagination } from '../components/common/TablePagination'
import { EmptyState } from '../components/common/EmptyState'
import { useNotice } from '../context/NoticeContext'
import { useApp } from '../context/AppContext'
import { useAuth } from '../context/AuthContext'
import { IS_DEMO } from '../lib/sumber'
import { downloadCsv, paginate } from '../lib/csv'
import { eventsCsv, filterEvents } from '../lib/riwayat'
import { STATUS_META } from '../components/studio/StatusBadge'
import { formatDateTime } from '../lib/utils'

export const RiwayatPage: React.FC = () => {
  const { events } = useApp()
  const { can } = useAuth()
  const notice = useNotice()
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const filtered = useMemo(() => filterEvents(events, query), [events, query])
  const { items, page: current } = paginate(filtered, page, pageSize)

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#1866EF] tracking-tight">Riwayat Status Studio</h1>
          <p className="text-sm text-slate-500 mt-1">
            {IS_DEMO ? 'Data contoh: satu malam dengan studio tutup siaran dan gangguan baca.' : 'Dicatat sejak halaman ini dibuka. Riwayat jangka panjang belum tersedia dari sumber data ini.'}
          </p>
        </div>
        {can('riwayat.unduh') && (
        <Button variant="outline" size="sm" disabled={filtered.length === 0} onClick={() => {
            downloadCsv('riwayat-status-studio.csv', eventsCsv(filtered))
            notice.success('Berkas CSV diunduh', `riwayat-status-studio.csv memuat ${filtered.length} baris.`)
          }}>
          <Download className="w-3.5 h-3.5 mr-1.5" /> Unduh CSV
        </Button>
        )}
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
                  <td colSpan={3}>
                    {events.length === 0 ? (
                      <EmptyState compact icon={History} title="Belum ada perubahan status" description="Perubahan status studio akan tercatat di sini begitu terjadi." />
                    ) : (
                      <EmptyState compact icon={SearchX} title="Studio tidak ditemukan" description="Tidak ada baris yang cocok dengan pencarian. Ubah atau kosongkan kolom pencarian." action={{ label: 'Kosongkan pencarian', onClick: () => setQuery('') }} />
                    )}
                  </td>
                </tr>
              )}
              {items.map((e) => (
                <tr key={`${e.tMs}-${e.studio}`} className="text-slate-700">
                  <td className="py-2 pr-4 tabular-nums whitespace-nowrap">{formatDateTime(e.tMs)}</td>
                  <td className="py-2 pr-4 font-medium text-slate-900">{e.studio}</td>
                  <td className="py-2">
                    <Badge variant={STATUS_META[e.status].variant} className="whitespace-nowrap">
                      {React.createElement(STATUS_META[e.status].icon, { className: 'w-3 h-3' })}
                      {STATUS_META[e.status].label}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <TablePagination
          currentPage={current}
          totalItems={filtered.length}
          pageSize={pageSize}
          onPageChange={setPage}
          onPageSizeChange={(n) => {
            setPageSize(n)
            setPage(1)
          }}
        />
      </Card>
    </div>
  )
}
