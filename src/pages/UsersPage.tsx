import React, { useMemo, useState } from 'react'
import { Plus, Users, UserCheck, Search, Pencil, Trash2 } from 'lucide-react'
import { AddEditUserModal } from '../components/modals/AddEditUserModal'
import { ConfirmModal } from '../components/modals/ConfirmModal'
import { useApp } from '../context/AppContext'
import { useToast } from '../context/ToastContext'
import { paginate } from '../lib/csv'
import type { AppUser } from '../types'

const select =
  'w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-700 focus:outline-hidden focus:ring-2 focus:ring-blue-500 cursor-pointer'

export const UsersPage: React.FC = () => {
  const { users, currentUser, removeUser, toggleUserStatus } = useApp()
  const { showError, showSuccess } = useToast()
  const [searchTerm, setSearchTerm] = useState('')
  const [roleFilter, setRoleFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [page, setPage] = useState(1)
  const [isAddEditOpen, setIsAddEditOpen] = useState(false)
  const [editingUser, setEditingUser] = useState<AppUser | null>(null)
  const [deletingUser, setDeletingUser] = useState<AppUser | null>(null)

  const filtered = useMemo(
    () =>
      users.filter((u) => {
        const q = searchTerm.trim().toLowerCase()
        const matchSearch = !q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q) || (u.nip ?? '').includes(q)
        return matchSearch && (!roleFilter || u.role === roleFilter) && (!statusFilter || u.status === statusFilter)
      }),
    [users, searchTerm, roleFilter, statusFilter],
  )
  const pg = paginate(filtered, page, 10)
  const activeCount = users.filter((u) => u.status === 'aktif').length

  const toggle = (id: string) => {
    const r = toggleUserStatus(id)
    if (!r.ok) showError('Tidak dapat mengubah status', r.reason ?? '')
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-[1400px] mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-blue-700 tracking-tight">Manajemen Pengguna & Kontrol Hak Akses</h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-3xl leading-relaxed">
            Pengaturan hak akses pengguna dan pemantauan status akun aktif.
          </p>
        </div>
        <button
          onClick={() => { setEditingUser(null); setIsAddEditOpen(true) }}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#1866EF] hover:bg-blue-700 text-white font-semibold text-sm transition-colors shadow-sm shrink-0 w-full sm:w-auto cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Pengguna Baru</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Total Akun Terdaftar</p>
            <p className="text-xl font-bold text-slate-900 mt-0.5">{users.length} Pengguna</p>
            <p className="text-xs text-slate-500 mt-0.5">{users.length} Admin</p>
          </div>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
            <UserCheck className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Status Akun Aktif</p>
            <p className="text-xl font-bold text-slate-900 mt-0.5">{activeCount} Aktif / {users.length - activeCount} Dinonaktifkan</p>
            <p className="text-xs text-slate-500 mt-0.5">Log perubahan tersimpan di Audit Log</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-200 space-y-3 bg-white">
          <div className="relative w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => { setSearchTerm(e.target.value); setPage(1) }}
              placeholder="Cari nama, email, atau NIP pengguna..."
              aria-label="Cari pengguna"
              className="w-full pl-10 pr-4 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-800 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-blue-500 transition-colors"
            />
          </div>
          <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3">
            <div className="w-full sm:w-auto sm:flex-1 sm:min-w-[220px]">
              <select value={roleFilter} onChange={(e) => { setRoleFilter(e.target.value); setPage(1) }} aria-label="Filter peran" className={select}>
                <option value="">Peran: Semua (Admin)</option>
                <option value="admin">Administrator</option>
              </select>
            </div>
            <div className="w-full sm:w-auto sm:flex-1 sm:min-w-[180px]">
              <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1) }} aria-label="Filter status" className={select}>
                <option value="">Status: Semua</option>
                <option value="aktif">Aktif</option>
                <option value="nonaktif">Non-aktif</option>
              </select>
            </div>
            <button
              onClick={() => { setSearchTerm(''); setRoleFilter(''); setStatusFilter(''); setPage(1) }}
              className="w-full sm:w-auto shrink-0 px-4 py-2 text-sm font-medium border border-red-200 text-red-500 bg-white hover:bg-red-50 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              Bersihkan Filter
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50/70 border-b border-slate-200 text-xs font-semibold text-slate-600">
              <tr>
                <th className="py-3 px-4 sm:px-6 font-semibold">Nama, Email & NIP</th>
                <th className="py-3 px-4 font-semibold">Peran Akses</th>
                <th className="py-3 px-4 font-semibold">Status Akun</th>
                <th className="py-3 px-4 text-center font-semibold">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {pg.items.length > 0 ? (
                pg.items.map((user) => {
                  const isMe = user.id === currentUser.id
                  const on = user.status === 'aktif'
                  return (
                    <tr key={user.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-4 px-4 sm:px-6 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-slate-100 text-slate-700 font-bold text-xs flex items-center justify-center">{user.name.charAt(0)}</div>
                          <div>
                            <p className="font-semibold text-slate-900 text-sm">
                              {user.name}
                              {isMe && <span className="text-slate-500 font-normal ml-1">(Anda)</span>}
                            </p>
                            <p className="text-xs text-slate-500 font-mono mt-0.5">{[user.email, user.nip].filter(Boolean).join(' | ') || '-'}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-4 whitespace-nowrap">
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">Administrator</span>
                      </td>
                      <td className="py-4 px-4 whitespace-nowrap">
                        <div className="flex items-center gap-2.5">
                          <button
                            type="button"
                            onClick={() => toggle(user.id)}
                            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-hidden focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 ${on ? 'bg-[#1866EF]' : 'bg-slate-200'}`}
                            role="switch"
                            aria-checked={on}
                            aria-label={`Status akun ${user.name}`}
                            title={on ? 'Nonaktifkan Akun' : 'Aktifkan Akun'}
                          >
                            <span aria-hidden="true" className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${on ? 'translate-x-5' : 'translate-x-0'}`} />
                          </button>
                          <span className={`text-xs font-medium ${on ? 'text-emerald-600' : 'text-slate-400'}`}>{on ? 'Aktif' : 'Nonaktif'}</span>
                        </div>
                      </td>
                      <td className="py-4 px-4 text-center whitespace-nowrap">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => { setEditingUser(user); setIsAddEditOpen(true) }}
                            className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:text-blue-600 hover:bg-blue-50 hover:border-blue-200 transition-colors cursor-pointer"
                            title="Edit Pengguna"
                            aria-label={`Edit ${user.name}`}
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setDeletingUser(user)}
                            className="p-1.5 rounded-lg border border-red-200 text-red-500 hover:text-red-700 hover:bg-red-50 transition-colors cursor-pointer"
                            title="Hapus Pengguna"
                            aria-label={`Hapus ${user.name}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })
              ) : (
                <tr>
                  <td colSpan={4} className="py-12 text-center text-slate-500">
                    <p className="font-semibold text-slate-700">Pengguna tidak ditemukan</p>
                    <p className="text-xs mt-1">Coba sesuaikan kata kunci atau filter pencarian</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="p-4 border-t border-slate-200 bg-white flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600">
          <span>
            Menampilkan {filtered.length === 0 ? 0 : (pg.page - 1) * 10 + 1}-{(pg.page - 1) * 10 + pg.items.length} dari {filtered.length} data
          </span>
          <div className="flex items-center gap-1">
            <button disabled={pg.page <= 1} onClick={() => setPage(pg.page - 1)} className="px-3 py-1.5 rounded-md border border-slate-200 bg-white hover:bg-slate-50 font-medium text-slate-700 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed">
              Sebelumnya
            </button>
            {Array.from({ length: pg.pages }, (_, i) => i + 1).map((n) => (
              <button key={n} onClick={() => setPage(n)} className={`w-8 h-8 rounded-md text-xs ${n === pg.page ? 'bg-[#1866EF] text-white font-semibold' : 'border border-slate-200 bg-white hover:bg-slate-50 font-medium text-slate-700 cursor-pointer'}`}>
                {n}
              </button>
            ))}
            <button disabled={pg.page >= pg.pages} onClick={() => setPage(pg.page + 1)} className="px-3 py-1.5 rounded-md border border-slate-200 bg-white hover:bg-slate-50 font-medium text-slate-700 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed">
              Selanjutnya
            </button>
          </div>
        </div>
      </div>

      <AddEditUserModal isOpen={isAddEditOpen} onClose={() => setIsAddEditOpen(false)} editingUser={editingUser} />
      <ConfirmModal
        open={!!deletingUser}
        title="Hapus pengguna?"
        description={`${deletingUser?.name ?? 'Pengguna'} tidak akan bisa masuk lagi. Tindakan ini tidak dapat dibatalkan.`}
        onClose={() => setDeletingUser(null)}
        onConfirm={() => {
          if (!deletingUser) return
          const r = removeUser(deletingUser.id)
          if (r.ok) showSuccess('Pengguna dihapus', `${deletingUser.name} telah dihapus.`)
          else showError('Tidak dapat menghapus', r.reason ?? '')
        }}
      />
    </div>
  )
}
