import React, { useState } from 'react'
import { CheckCircle2, BellOff } from 'lucide-react'
import { Button } from '../components/ui/button'
import { Card } from '../components/ui/card'
import { Badge } from '../components/ui/badge'
import { Pagination } from '../components/common/Pagination'
import { useApp } from '../context/AppContext'
import { useToast } from '../context/ToastContext'
import { formatClock, formatDateTime, formatDuration } from '../lib/utils'
import { paginate } from '../lib/csv'
import type { AlertKind } from '../types'

export const KIND_LABEL: Record<AlertKind, string> = {
  hening: 'Hening saat channel aktif',
  stream_gagal: 'Stream audio gagal',
  ember_putus: 'Koneksi Ember+ terputus',
}

export const AlertsPage: React.FC = () => {
  const { alerts, acknowledgeAlert, currentUser } = useApp()
  const { showSuccess } = useToast()
  const [tab, setTab] = useState<'aktif' | 'riwayat'>('aktif')
  const [page, setPage] = useState(1)
  const [ackId, setAckId] = useState<string | null>(null)
  const [note, setNote] = useState('')
  const now = Date.now()

  const active = alerts.filter((a) => !a.resolvedAt).sort((a, b) => b.startedAt - a.startedAt)
  const closed = alerts.filter((a) => a.resolvedAt).sort((a, b) => b.startedAt - a.startedAt)
  const list = tab === 'aktif' ? active : closed
  const pg = paginate(list, page, 8)

  const submit = (id: string) => {
    acknowledgeAlert(id, note.trim() || undefined)
    showSuccess('Peringatan diakui', `Diakui oleh ${currentUser.name}.`)
    setAckId(null)
    setNote('')
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-[#1866EF] tracking-tight">Peringatan</h1>
        <p className="text-sm text-slate-500 mt-1">Peringatan dibuat otomatis dari kondisi studio. Akui peringatan agar operator lain tahu sudah ditangani.</p>
      </div>

      <div className="flex gap-1 border-b border-slate-200" role="tablist">
        {(['aktif', 'riwayat'] as const).map((t) => (
          <button
            key={t}
            role="tab"
            aria-selected={tab === t}
            onClick={() => {
              setTab(t)
              setPage(1)
            }}
            className={`px-4 py-2 text-xs font-semibold border-b-2 -mb-px ${tab === t ? 'border-[#0066FF] text-[#0066FF]' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
          >
            {t === 'aktif' ? `Aktif (${active.length})` : `Sudah selesai (${closed.length})`}
          </button>
        ))}
      </div>

      {list.length === 0 ? (
        <Card className="p-10 text-center">
          <BellOff className="w-8 h-8 mx-auto text-slate-300" />
          <p className="mt-3 text-sm font-semibold text-slate-700">{tab === 'aktif' ? 'Tidak ada peringatan aktif' : 'Belum ada peringatan yang selesai'}</p>
          <p className="mt-1 text-xs text-slate-500">Gunakan menu Simulasi Kondisi untuk memicu peringatan.</p>
        </Card>
      ) : (
        <div className="space-y-3">
          {pg.items.map((a) => (
            <Card key={a.id} className="p-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-slate-900">{a.studioName}</span>
                    <Badge variant={a.level === 'kritis' ? 'destructive' : 'warning'}>{a.level === 'kritis' ? 'Kritis' : 'Peringatan'}</Badge>
                  </div>
                  <p className="text-xs text-slate-600 mt-1">{KIND_LABEL[a.kind]}</p>
                  <p className="text-[11px] text-slate-400 mt-1">
                    Mulai {formatDateTime(a.startedAt)} · durasi {formatDuration((a.resolvedAt ?? now) - a.startedAt)}
                    {a.resolvedAt && ` · selesai ${formatClock(a.resolvedAt)}`}
                  </p>
                  {a.ackBy && (
                    <p className="text-[11px] text-emerald-700 mt-1 inline-flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> Diakui {a.ackBy} pukul {formatClock(a.ackAt ?? 0)}
                      {a.ackNote && <span className="text-slate-500"> — “{a.ackNote}”</span>}
                    </p>
                  )}
                </div>
                {!a.resolvedAt && !a.ackBy && ackId !== a.id && (
                  <Button size="sm" variant="outline" onClick={() => setAckId(a.id)}>
                    Akui
                  </Button>
                )}
              </div>
              {ackId === a.id && (
                <div className="mt-3 flex flex-col sm:flex-row gap-2">
                  <input
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Catatan (opsional), mis. teknisi sedang menuju studio"
                    aria-label="Catatan pengakuan"
                    className="flex-1 px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                  />
                  <Button size="sm" onClick={() => submit(a.id)}>Simpan</Button>
                  <Button size="sm" variant="outline" onClick={() => setAckId(null)}>Batal</Button>
                </div>
              )}
            </Card>
          ))}
          <Pagination page={pg.page} pages={pg.pages} onChange={setPage} />
        </div>
      )}
    </div>
  )
}
