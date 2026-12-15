import React from 'react'
import { Send } from 'lucide-react'
import { Badge } from '../ui/badge'
import { Button } from '../ui/button'
import { Card } from '../ui/card'
import { Select } from '../ui/select'
import { EmptyState } from '../common/EmptyState'
import { formatClock } from '../../lib/utils'
import { VISIBLE_LOG_ENTRIES, type LogEntry } from '../../lib/notifikasi-sesi'
import type { PesanKind, Recipient } from '../../lib/notifikasi'

const KIND_LABEL: Record<PesanKind, string> = { gangguan: 'Gangguan', pengingat: 'Pengingat', pemulihan: 'Pemulihan', laporan: 'Laporan pagi' }

interface HistoryCardProps {
  recipients: Recipient[]
  selected: Recipient | undefined
  log: LogEntry[]
  isSenderConnected: boolean
  onSelect: (id: string) => void
  onSendTest: () => void
}

export const HistoryCard: React.FC<HistoryCardProps> = ({ recipients, selected, log, isSenderConnected, onSelect, onSendTest }) => (
  <Card className="p-5 space-y-4">
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <h2 className="text-sm font-bold text-slate-900">Riwayat pengiriman</h2>
      <div className="flex flex-col sm:flex-row gap-2 sm:items-center">
        <Select aria-label="Kirim tes ke" className="sm:w-56" value={selected?.id ?? ''} onChange={(e) => onSelect(e.target.value)} disabled={recipients.length === 0}>
          {recipients.length === 0 && <option value="">Belum ada penerima</option>}
          {recipients.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name}
            </option>
          ))}
        </Select>
        <Button variant="outline" size="sm" className="h-10" onClick={onSendTest} disabled={!selected || !isSenderConnected}>
          Kirim pesan tes
        </Button>
      </div>
    </div>
    {log.length === 0 ? (
      <EmptyState compact icon={Send} title="Belum ada pesan terkirim" description="Kirim pesan tes untuk memastikan penerima menerima notifikasi." />
    ) : (
      <ul className="divide-y divide-slate-100">
        {log.slice(0, VISIBLE_LOG_ENTRIES).map((e) => (
          <li key={e.id} className="py-2 flex items-center justify-between gap-3 text-xs">
            <div className="min-w-0">
              <p className="text-slate-800 font-medium truncate">{e.to}</p>
              <p className="text-slate-500">
                {formatClock(e.ms)} WIB · {KIND_LABEL[e.kind]} (tes)
              </p>
            </div>
            <Badge variant={e.ok ? 'success' : 'destructive'}>{e.ok ? 'Terkirim' : 'Gagal'}</Badge>
          </li>
        ))}
      </ul>
    )}
  </Card>
)
