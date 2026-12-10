import React, { useState } from 'react'
import { Download, History as HistoryIcon } from 'lucide-react'
import { Button } from '../components/ui/button'
import { Card } from '../components/ui/card'
import { Pagination } from '../components/common/Pagination'
import { STATUS_META } from '../components/studio/StatusBadge'
import { useApp } from '../context/AppContext'
import { useToast } from '../context/ToastContext'
import { formatDateTime } from '../lib/utils'
import { downloadCsv, paginate, toCsv } from '../lib/csv'

const label = (s: string | null) => (s === null ? '—' : STATUS_META[s as keyof typeof STATUS_META]?.label ?? s)

export const HistoryPage: React.FC = () => {
  const { events, studios } = useApp()
  const { showSuccess, showInfo } = useToast()
  const [studioId, setStudioId] = useState('semua')
  const [page, setPage] = useState(1)

  const filtered = events.filter((e) => studioId === 'semua' || e.studioId === studioId)
  const pg = paginate(filtered, page, 10)

  const exportCsv = () => {
    if (filtered.length === 0) return showInfo('Tidak ada data', 'Belum ada riwayat untuk diekspor.')
    downloadCsv(
      'riwayat-status-studio.csv',
      toCsv(['Waktu (WIB)', 'Studio', 'Dari', 'Menjadi'], filtered.map((e) => [formatDateTime(e.at), e.studioName, label(e.from), label(e.to)])),
    )
    showSuccess('Ekspor selesai', `${filtered.length} baris diekspor ke CSV.`)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#1866EF] tracking-tight">Riwayat</h1>
          <p className="text-sm text-slate-500 mt-1">Catatan perubahan status studio, terbaru di atas.</p>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={studioId}
            onChange={(e) => {
              setStudioId(e.target.value)
              setPage(1)
            }}
            aria-label="Filter studio"
            className="px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
          >
            <option value="semua">Semua studio</option>
            {studios.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
          <Button variant="outline" size="sm" onClick={exportCsv}>
            <Download className="w-3.5 h-3.5 mr-1.5" /> Ekspor CSV
          </Button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <Card className="p-10 text-center">
          <HistoryIcon className="w-8 h-8 mx-auto text-slate-300" />
          <p className="mt-3 text-sm font-semibold text-slate-700">Belum ada riwayat</p>
          <p className="mt-1 text-xs text-slate-500">Perubahan status akan tercatat di sini.</p>
        </Card>
      ) : (
        <Card className="p-4">
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="text-slate-500">
                <tr>
                  <th className="text-left font-semibold py-2 pr-4">Waktu (WIB)</th>
                  <th className="text-left font-semibold py-2 pr-4">Studio</th>
                  <th className="text-left font-semibold py-2">Perubahan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {pg.items.map((e) => (
                  <tr key={e.id}>
                    <td className="py-2.5 pr-4 tabular-nums text-slate-600">{formatDateTime(e.at)}</td>
                    <td className="py-2.5 pr-4 font-medium text-slate-800">{e.studioName}</td>
                    <td className="py-2.5 text-slate-700">
                      {label(e.from)} → <span className="font-semibold">{label(e.to)}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={pg.page} pages={pg.pages} onChange={setPage} />
        </Card>
      )}
    </div>
  )
}
