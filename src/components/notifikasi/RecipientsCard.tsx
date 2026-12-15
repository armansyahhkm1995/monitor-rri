import React, { useState } from 'react'
import { UserPlus } from 'lucide-react'
import { Button } from '../ui/button'
import { Card } from '../ui/card'
import { Input } from '../ui/input'
import { Select } from '../ui/select'
import { ConfirmDialog } from '../common/ConfirmDialog'
import { EmptyState } from '../common/EmptyState'
import { RecipientRow } from './RecipientRow'
import { MAX_RECIPIENTS, type Config, type Kind, type Recipient } from '../../lib/notifikasi'

interface RecipientsCardProps {
  config: Config
  onPatchRecipient: (id: string, patch: Partial<Pick<Recipient, 'active' | 'types' | 'laporanPagi'>>) => void
  /** Mengembalikan pesan galat, atau null bila penerima tertambah */
  onAdd: (input: { name: string; kind: Kind; phone: string }) => string | null
  onRemove: (recipient: Recipient) => void
}

export const RecipientsCard: React.FC<RecipientsCardProps> = ({ config, onPatchRecipient, onAdd, onRemove }) => {
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [toDelete, setToDelete] = useState<Recipient | null>(null)
  const [kind, setKind] = useState<Kind>('orang')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [addError, setAddError] = useState<string | null>(null)
  const isFull = config.recipients.length >= MAX_RECIPIENTS

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const error = onAdd({ name, kind, phone })
    setAddError(error)
    if (!error) {
      setName('')
      setPhone('')
    }
  }

  return (
    <Card className="p-5 space-y-4">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-sm font-bold text-slate-900">
          Penerima ({config.recipients.length} dari {MAX_RECIPIENTS})
        </h2>
        <p className="text-xs text-slate-500">Atur jenis gangguan yang diterima tiap penerima.</p>
      </div>

      {config.recipients.length === 0 ? (
        <EmptyState compact icon={UserPlus} title="Belum ada penerima" description="Tambahkan nomor atau grup di bawah agar gangguan bisa dikirim." />
      ) : (
        <ul className="divide-y divide-slate-100 border-y border-slate-100">
          {config.recipients.map((r) => (
            <RecipientRow
              key={r.id}
              recipient={r}
              isExpanded={expandedId === r.id}
              onToggleExpand={() => setExpandedId(expandedId === r.id ? null : r.id)}
              onPatch={(patch) => onPatchRecipient(r.id, patch)}
              onDelete={() => setToDelete(r)}
            />
          ))}
        </ul>
      )}

      <form onSubmit={submit} className="space-y-2">
        <div className="flex flex-col sm:flex-row gap-2">
          <Select aria-label="Jenis penerima" className="sm:w-32" value={kind} onChange={(e) => setKind(e.target.value as Kind)}>
            <option value="orang">Orang</option>
            <option value="grup">Grup</option>
          </Select>
          <Input aria-label="Nama" placeholder={kind === 'grup' ? 'Nama grup WhatsApp' : 'Nama'} value={name} onChange={(e) => setName(e.target.value)} />
          {kind === 'orang' && <Input aria-label="Nomor WhatsApp" placeholder="08123456789" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />}
          <Button type="submit" disabled={isFull}>
            Tambah
          </Button>
        </div>
        {isFull && <p className="text-xs text-slate-500">Batas {MAX_RECIPIENTS} penerima tercapai. Hapus satu penerima untuk menambah yang baru.</p>}
        {addError && (
          <p role="alert" className="text-xs text-rose-600">
            {addError}
          </p>
        )}
        {kind === 'grup' && <p className="text-xs text-slate-500">Grup harus sudah menambahkan nomor pengirim sebagai anggota agar pesan bisa masuk.</p>}
      </form>

      {toDelete && (
        <ConfirmDialog
          title="Hapus penerima?"
          confirmLabel="Hapus"
          onClose={() => setToDelete(null)}
          onConfirm={() => {
            onRemove(toDelete)
            setToDelete(null)
          }}
        >
          <span className="font-semibold">{toDelete.name}</span> tidak akan menerima notifikasi lagi. Pengaturan jenis gangguannya ikut terhapus.
        </ConfirmDialog>
      )}
    </Card>
  )
}
