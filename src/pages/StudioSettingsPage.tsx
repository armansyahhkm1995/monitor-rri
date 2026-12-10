import React, { useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { Button } from '../components/ui/button'
import { Card } from '../components/ui/card'
import { Badge } from '../components/ui/badge'
import { AddStudioModal } from '../components/modals/AddStudioModal'
import { ConfirmModal } from '../components/modals/ConfirmModal'
import { useApp } from '../context/AppContext'
import { useToast } from '../context/ToastContext'

export const StudioSettingsPage: React.FC = () => {
  const { studios, setStudioEnabled, removeStudio } = useApp()
  const { showSuccess } = useToast()
  const [adding, setAdding] = useState(false)
  const [removing, setRemoving] = useState<string | null>(null)
  const target = studios.find((s) => s.id === removing)

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#1866EF] tracking-tight">Studio</h1>
          <p className="text-sm text-slate-500 mt-1">Daftar studio yang dipantau beserta pemetaan ke Ember+ dan stream audio (nilai contoh).</p>
        </div>
        <Button size="sm" onClick={() => setAdding(true)}>
          <Plus className="w-3.5 h-3.5 mr-1.5" /> Tambah studio
        </Button>
      </div>

      <Card className="p-4">
        {studios.length === 0 ? (
          <p className="py-8 text-center text-xs text-slate-500">Belum ada studio. Tambahkan studio pertama.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="text-slate-500">
                <tr>
                  <th className="text-left font-semibold py-2 pr-4">Studio</th>
                  <th className="text-left font-semibold py-2 pr-4">Path Ember+</th>
                  <th className="text-left font-semibold py-2 pr-4">Stream AES67</th>
                  <th className="text-left font-semibold py-2 pr-4">Status</th>
                  <th className="text-right font-semibold py-2">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {studios.map((s) => (
                  <tr key={s.id}>
                    <td className="py-2.5 pr-4 font-medium text-slate-800">{s.name}</td>
                    <td className="py-2.5 pr-4 text-slate-600 tabular-nums">{s.emberPath || '—'}</td>
                    <td className="py-2.5 pr-4 text-slate-600 tabular-nums">{s.streamAddr || '—'}</td>
                    <td className="py-2.5 pr-4"><Badge variant={s.enabled ? 'success' : 'secondary'}>{s.enabled ? 'Dipantau' : 'Nonaktif'}</Badge></td>
                    <td className="py-2.5 text-right whitespace-nowrap">
                      <Button size="sm" variant="outline" onClick={() => setStudioEnabled(s.id, !s.enabled)}>
                        {s.enabled ? 'Nonaktifkan' : 'Aktifkan'}
                      </Button>
                      <Button size="sm" variant="outline" className="ml-2 text-[#EF4444]" onClick={() => setRemoving(s.id)} aria-label={`Hapus ${s.name}`}>
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <AddStudioModal open={adding} onClose={() => setAdding(false)} />
      <ConfirmModal
        open={!!removing}
        title="Hapus studio?"
        description={`${target?.name ?? 'Studio'} dan riwayat peringatannya tidak akan tampil lagi di dashboard.`}
        onClose={() => setRemoving(null)}
        onConfirm={() => {
          if (!removing) return
          removeStudio(removing)
          showSuccess('Studio dihapus', `${target?.name ?? ''} telah dihapus.`)
        }}
      />
    </div>
  )
}
