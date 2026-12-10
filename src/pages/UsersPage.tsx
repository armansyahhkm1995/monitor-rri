import React, { useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { Button } from '../components/ui/button'
import { Card } from '../components/ui/card'
import { Badge } from '../components/ui/badge'
import { AddUserModal } from '../components/modals/AddUserModal'
import { ConfirmModal } from '../components/modals/ConfirmModal'
import { useApp } from '../context/AppContext'
import { useToast } from '../context/ToastContext'

export const UsersPage: React.FC = () => {
  const { users, currentUser, removeUser, toggleUserStatus } = useApp()
  const { showError, showSuccess } = useToast()
  const [adding, setAdding] = useState(false)
  const [removing, setRemoving] = useState<string | null>(null)
  const target = users.find((u) => u.id === removing)

  const toggle = (id: string) => {
    const r = toggleUserStatus(id)
    if (!r.ok) showError('Tidak dapat mengubah status', r.reason ?? '')
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#1866EF] tracking-tight">Pengguna & Role</h1>
          <p className="text-sm text-slate-500 mt-1">Prototype ini hanya memuat role Admin. Role lain menyusul pada tahap berikutnya.</p>
        </div>
        <Button size="sm" onClick={() => setAdding(true)}>
          <Plus className="w-3.5 h-3.5 mr-1.5" /> Tambah pengguna
        </Button>
      </div>

      <Card className="p-4">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="text-slate-500">
              <tr>
                <th className="text-left font-semibold py-2 pr-4">Nama</th>
                <th className="text-left font-semibold py-2 pr-4">Email / NIP</th>
                <th className="text-left font-semibold py-2 pr-4">Role</th>
                <th className="text-left font-semibold py-2 pr-4">Status</th>
                <th className="text-right font-semibold py-2">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="py-2.5 pr-4 font-medium text-slate-800">
                    {u.name}
                    {u.id === currentUser.id && <span className="ml-1.5 text-[10px] text-slate-400">(Anda)</span>}
                  </td>
                  <td className="py-2.5 pr-4 text-slate-600">{u.email}{u.nip ? ` · ${u.nip}` : ''}</td>
                  <td className="py-2.5 pr-4"><Badge variant="info">Admin</Badge></td>
                  <td className="py-2.5 pr-4"><Badge variant={u.status === 'aktif' ? 'success' : 'secondary'}>{u.status === 'aktif' ? 'Aktif' : 'Nonaktif'}</Badge></td>
                  <td className="py-2.5 text-right whitespace-nowrap">
                    <Button size="sm" variant="outline" onClick={() => toggle(u.id)}>
                      {u.status === 'aktif' ? 'Nonaktifkan' : 'Aktifkan'}
                    </Button>
                    <Button size="sm" variant="outline" className="ml-2 text-[#EF4444]" onClick={() => setRemoving(u.id)} aria-label={`Hapus ${u.name}`}>
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <AddUserModal open={adding} onClose={() => setAdding(false)} />
      <ConfirmModal
        open={!!removing}
        title="Hapus pengguna?"
        description={`${target?.name ?? 'Pengguna'} tidak akan bisa masuk lagi. Tindakan ini tidak dapat dibatalkan.`}
        onClose={() => setRemoving(null)}
        onConfirm={() => {
          if (!removing) return
          const r = removeUser(removing)
          if (r.ok) showSuccess('Pengguna dihapus', `${target?.name ?? ''} telah dihapus.`)
          else showError('Tidak dapat menghapus', r.reason ?? '')
        }}
      />
    </div>
  )
}
