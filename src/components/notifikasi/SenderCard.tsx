import React, { useState } from 'react'
import { Button } from '../ui/button'
import { Card } from '../ui/card'
import { Input } from '../ui/input'
import { ConfirmDialog } from '../common/ConfirmDialog'
import { formatClock } from '../../lib/utils'
import type { LogEntry, Sender } from '../../lib/notifikasi-sesi'

interface SenderCardProps {
  sender: Sender
  lastOk: LogEntry | undefined
  onDetach: () => void
  /** Mengembalikan pesan galat, atau null bila tersambung */
  onConnect: (number: string) => string | null
}

export const SenderCard: React.FC<SenderCardProps> = ({ sender, lastOk, onDetach, onConnect }) => {
  const [isConfirmingDetach, setIsConfirmingDetach] = useState(false)
  const [pairing, setPairing] = useState('')
  const [pairError, setPairError] = useState<string | null>(null)

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const error = onConnect(pairing)
    setPairError(error)
    if (!error) setPairing('')
  }

  return (
    <Card className="p-5 space-y-4">
      <h2 className="text-sm font-bold text-slate-900">Nomor pengirim</h2>
      {sender.connected ? (
        <>
          <p className="text-sm text-slate-700">
            Tersambung sebagai <span className="font-semibold">{sender.number}</span>
          </p>
          <Button variant="outline" size="sm" className="border-rose-200 text-rose-600 hover:bg-rose-50" onClick={() => setIsConfirmingDetach(true)}>
            Lepas nomor
          </Button>
        </>
      ) : (
        <form onSubmit={submit} className="space-y-2">
          <p className="text-sm text-slate-600">Masukkan nomor WhatsApp yang akan mengirim notifikasi, lalu pindai kode QR dari aplikasi WhatsApp di ponsel nomor itu.</p>
          <div className="flex flex-col sm:flex-row gap-2">
            <Input aria-label="Nomor pengirim" placeholder="081200000001" inputMode="tel" value={pairing} onChange={(e) => setPairing(e.target.value)} />
            <Button type="submit">Sambungkan ulang</Button>
          </div>
          {pairError && <p className="text-xs text-rose-600">{pairError}</p>}
        </form>
      )}
      <p className="text-xs text-slate-500">{lastOk ? `Terakhir mengirim pukul ${formatClock(lastOk.ms)} WIB ke ${lastOk.to}.` : 'Belum ada pesan terkirim.'}</p>
      {isConfirmingDetach && (
        <ConfirmDialog
          title="Lepas nomor pengirim?"
          confirmLabel="Lepas nomor"
          onClose={() => setIsConfirmingDetach(false)}
          onConfirm={() => {
            onDetach()
            setIsConfirmingDetach(false)
          }}
        >
          Notifikasi gangguan dan laporan pagi berhenti terkirim sampai nomor disambungkan lagi. Gangguan yang terjadi selama itu tidak dikirim ulang.
        </ConfirmDialog>
      )}
    </Card>
  )
}
