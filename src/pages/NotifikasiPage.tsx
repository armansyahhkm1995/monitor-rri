import React from 'react'
import { Badge } from '../components/ui/badge'
import { HistoryCard } from '../components/notifikasi/HistoryCard'
import { RecipientsCard } from '../components/notifikasi/RecipientsCard'
import { RulesCard } from '../components/notifikasi/RulesCard'
import { SenderCard } from '../components/notifikasi/SenderCard'
import { useNotifikasi } from '../hooks/useNotifikasi'

export const NotifikasiPage: React.FC = () => {
  const n = useNotifikasi()
  const lastOk = n.log.find((e) => e.ok)

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#1866EF] tracking-tight">Notifikasi WhatsApp</h1>
          <p className="text-sm text-slate-500 mt-1">Gangguan dikirim saat terjadi dan saat pulih. Status siaran dikirim tiap pagi. Pesan satu arah, penerima tidak bisa membalas.</p>
        </div>
        <Badge variant={n.sender.connected ? 'success' : 'destructive'}>{n.sender.connected ? 'Tersambung' : 'Terputus'}</Badge>
      </div>

      {!n.sender.connected && (
        <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          WhatsApp terputus. Gangguan dan laporan pagi tidak akan terkirim sampai nomor pengirim disambungkan lagi.
        </p>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <SenderCard sender={n.sender} lastOk={lastOk} onDetach={n.detach} onConnect={n.connect} />
        <RulesCard config={n.config} onPatch={n.patch} />
      </div>

      <RecipientsCard config={n.config} onPatchRecipient={n.patchRecipient} onAdd={n.add} onRemove={n.remove} />

      <HistoryCard
        recipients={n.config.recipients}
        selected={n.selectedTest}
        log={n.log}
        isSenderConnected={n.sender.connected}
        onSelect={n.setTestTo}
        onSendTest={n.sendTest}
      />
    </div>
  )
}
