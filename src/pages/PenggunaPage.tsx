import React, { useMemo, useState } from 'react'
import { Edit3, Search, Trash2, UserX } from 'lucide-react'
import { Badge } from '../components/ui/badge'
import { Button } from '../components/ui/button'
import { Card } from '../components/ui/card'
import { Input } from '../components/ui/input'
import { TablePagination } from '../components/common/TablePagination'
import { UserFormModal } from '../components/pengguna/UserFormModal'
import { ConfirmDialog } from '../components/common/ConfirmDialog'
import { EmptyState } from '../components/common/EmptyState'
import { useNotice } from '../context/NoticeContext'
import { useAuth } from '../context/AuthContext'
import { paginate } from '../lib/csv'
import type { Account } from '../lib/auth'
import { ALL_PERMISSIONS } from '../lib/izin'

type RoleFilter = '' | 'admin' | 'user'
type StatusFilter = '' | 'aktif' | 'nonaktif'

const filterSelect = 'w-full sm:w-48 h-10 px-3 text-xs bg-white border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#0066FF] cursor-pointer'

export const PenggunaPage: React.FC = () => {
  const { accounts, account, addUser, updateUser, removeUser, setUserActive } = useAuth()
  const [query, setQuery] = useState('')
  const [role, setRole] = useState<RoleFilter>('')
  const [status, setStatus] = useState<StatusFilter>('')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  /** undefined = modal tertutup, null = akun baru */
  const [editing, setEditing] = useState<Account | null | undefined>(undefined)
  const [toDelete, setToDelete] = useState<Account | null>(null)
  const notice = useNotice()

  const clearFilters = () => {
    setQuery('')
    setRole('')
    setStatus('')
    setPage(1)
  }
  /** Menampilkan galat bila ditolak, atau notifikasi sukses/peringatan bila berhasil. */
  const report = (error: string | null, done: { level: 'success' | 'warning'; title: string; message: string }) =>
    error ? notice.error('Tindakan ditolak', error) : notice.notify(done)
  const toggleActive = (a: Account) =>
    report(setUserActive(a.id, !a.active), a.active ? { level: 'warning', title: 'Akun dinonaktifkan', message: `${a.name} tidak bisa masuk sampai diaktifkan kembali.` } : { level: 'success', title: 'Akun diaktifkan', message: `${a.name} bisa masuk kembali.` })

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return accounts.filter(
      (a) =>
        (!q || a.name.toLowerCase().includes(q) || a.email.toLowerCase().includes(q) || a.nip.includes(q)) &&
        (!role || a.role === role) &&
        (!status || (status === 'aktif') === a.active),
    )
  }, [accounts, query, role, status])
  const { items, page: current } = paginate(filtered, page, pageSize)

  const adminCount = accounts.filter((a) => a.role === 'admin').length
  const activeCount = accounts.filter((a) => a.active).length

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#1866EF] tracking-tight">Manajemen Pengguna</h1>
          <p className="text-sm text-slate-500 mt-1">Tambah, ubah, dan nonaktifkan akun, serta atur halaman dan blok yang boleh dilihat tiap pengguna.</p>
        </div>
        <Button size="sm" onClick={() => setEditing(null)}>
          Tambah Pengguna Baru
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Card className="p-4">
          <p className="text-xs font-medium text-slate-500 mb-1">Total Akun Terdaftar</p>
          <p className="text-xl font-bold text-slate-900">{accounts.length} Pengguna</p>
          <p className="text-[11px] text-slate-400 mt-1">
            {adminCount} Admin · {accounts.length - adminCount} Pengguna biasa
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-slate-500 mb-1">Status Akun</p>
          <p className="text-xl font-bold text-slate-900">
            {activeCount} Aktif / {accounts.length - activeCount} Nonaktif
          </p>
          <p className="text-[11px] text-slate-400 mt-1">Akun nonaktif tidak bisa masuk</p>
        </Card>
      </div>

      <Card className="p-5 space-y-4">
        <div className="relative w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" aria-hidden />
          <Input
            aria-label="Cari pengguna"
            placeholder="Cari nama, email, atau NIP"
            className="pl-9"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setPage(1)
            }}
          />
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <select aria-label="Filter peran" className={filterSelect} value={role} onChange={(e) => { setRole(e.target.value as RoleFilter); setPage(1) }}>
            <option value="">Peran: Semua</option>
            <option value="admin">Administrator</option>
            <option value="user">Pengguna biasa</option>
          </select>
          <select aria-label="Filter status" className={filterSelect} value={status} onChange={(e) => { setStatus(e.target.value as StatusFilter); setPage(1) }}>
            <option value="">Status: Semua</option>
            <option value="aktif">Aktif</option>
            <option value="nonaktif">Nonaktif</option>
          </select>
        </div>

        {/* Ponsel: kartu per pengguna, sama seperti Edit Tool */}
        <div className="sm:hidden -mx-5 border-t border-slate-200 divide-y divide-slate-100">
          {items.length === 0 && <EmptyState compact icon={UserX} title="Tidak ada pengguna yang cocok" description="Ubah kata kunci atau filter peran dan status." action={{ label: 'Hapus filter', onClick: clearFilters }} />}
          {items.map((a) => {
            const isSelf = a.id === account?.id
            return (
              <div key={a.id} className="p-4 space-y-3">
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-full bg-slate-100 text-slate-700 font-bold text-xs flex items-center justify-center shrink-0" aria-hidden>
                    {a.name.charAt(0)}
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-900 text-sm">
                      {a.name} {isSelf && <span className="font-normal text-slate-500">(Anda)</span>}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5 break-all">{[a.email, a.nip].filter(Boolean).join(' | ')}</p>
                  </div>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <Badge variant={a.role === 'admin' ? 'default' : 'secondary'} className="whitespace-nowrap">
                    {a.role === 'admin' ? 'Administrator' : 'Pengguna biasa'}
                  </Badge>
                  <span className="text-xs text-slate-500">{a.role === 'admin' ? 'Semua izin' : `${a.permissions.length} dari ${ALL_PERMISSIONS.length} izin`}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={a.active}
                    aria-label={`${a.active ? 'Nonaktifkan' : 'Aktifkan'} ${a.name}`}
                    onClick={() => toggleActive(a)}
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${a.active ? 'bg-[#1866EF]' : 'bg-slate-200'}`}
                  >
                    <span className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition ${a.active ? 'translate-x-5' : 'translate-x-0'}`} />
                  </button>
                  <span className={`text-xs font-medium ${a.active ? 'text-emerald-600' : 'text-slate-400'}`}>{a.active ? 'Aktif' : 'Nonaktif'}</span>
                </div>
                <div className="space-y-2">
                  <button type="button" onClick={() => setEditing(a)} className="w-full px-3 py-2 rounded-lg border border-slate-200 text-slate-700 text-xs font-semibold cursor-pointer">
                    Ubah Pengguna
                  </button>
                  {!isSelf && (
                    <button type="button" onClick={() => setToDelete(a)} className="w-full px-3 py-2 rounded-lg border border-red-200 text-red-500 text-xs font-semibold cursor-pointer">
                      Hapus Pengguna
                    </button>
                  )}
                </div>
              </div>
            )
          })}
        </div>

        <div className="hidden sm:block overflow-x-auto">
          <table className="w-full text-xs min-w-[640px]">
            <thead>
              <tr className="text-left text-slate-400">
                <th className="py-2 pr-4 font-medium">Nama &amp; Email</th>
                <th className="py-2 pr-4 font-medium">Peran Akses</th>
                <th className="py-2 pr-4 font-medium">Izin</th>
                <th className="py-2 pr-4 font-medium">Status Akun</th>
                <th className="py-2 font-medium text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.length === 0 && (
                <tr>
                  <td colSpan={5}><EmptyState compact icon={UserX} title="Tidak ada pengguna yang cocok" description="Ubah kata kunci atau filter peran dan status." action={{ label: 'Hapus filter', onClick: clearFilters }} /></td>
                </tr>
              )}
              {items.map((a) => {
                const isSelf = a.id === account?.id
                return (
                  <tr key={a.id} className="text-slate-700">
                    <td className="py-3 pr-4">
                      <div className="font-semibold text-slate-900">
                        {a.name} {isSelf && <span className="font-normal text-slate-400">(Anda)</span>}
                      </div>
                      <div className="text-[11px] text-slate-400">{a.email}</div>
                    </td>
                    <td className="py-3 pr-4">
                      <Badge variant={a.role === 'admin' ? 'default' : 'secondary'} className="whitespace-nowrap">
                        {a.role === 'admin' ? 'Administrator' : 'Pengguna biasa'}
                      </Badge>
                    </td>
                    <td className="py-3 pr-4 whitespace-nowrap">
                      {a.role === 'admin' ? 'Semua izin' : `${a.permissions.length} dari ${ALL_PERMISSIONS.length} izin`}
                    </td>
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          role="switch"
                          aria-checked={a.active}
                          aria-label={`${a.active ? 'Nonaktifkan' : 'Aktifkan'} ${a.name}`}
                          onClick={() => toggleActive(a)}
                          className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus:outline-none focus:ring-2 focus:ring-[#1866EF] focus:ring-offset-2 ${a.active ? 'bg-[#1866EF]' : 'bg-slate-200'}`}
                        >
                          <span className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition ${a.active ? 'translate-x-5' : 'translate-x-0'}`} />
                        </button>
                        <Badge variant={a.active ? 'success' : 'outline'}>{a.active ? 'Aktif' : 'Nonaktif'}</Badge>
                      </div>
                    </td>
                    <td className="py-3 text-right whitespace-nowrap">
                      <button type="button" onClick={() => setEditing(a)} title="Edit Pengguna" aria-label={`Edit ${a.name}`} className="p-1.5 rounded text-slate-500 hover:text-slate-800 hover:bg-slate-100 cursor-pointer">
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      {!isSelf && (
                        <button type="button" onClick={() => setToDelete(a)} title="Hapus Pengguna" aria-label={`Hapus ${a.name}`} className="p-1.5 rounded text-rose-600 hover:bg-rose-50 cursor-pointer">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </td>
                  </tr>
                )
              })}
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

      {editing !== undefined && (
        <UserFormModal
          key={editing?.id ?? 'baru'}
          editing={editing}
          onClose={() => setEditing(undefined)}
          onSave={(input) => {
            const error = editing ? updateUser(editing.id, input) : addUser(input)
            if (!error) {
              setEditing(undefined)
              notice.success(editing ? 'Perubahan disimpan' : 'Pengguna ditambahkan', editing ? `Data dan izin akses ${input.name.trim()} diperbarui.` : `${input.name.trim()} sekarang bisa masuk ke aplikasi.`)
            }
            return error
          }}
        />
      )}

      {toDelete && (
        <ConfirmDialog
          title="Hapus pengguna?"
          confirmLabel="Hapus"
          onClose={() => setToDelete(null)}
          onConfirm={() => {
            report(removeUser(toDelete.id), { level: 'success', title: 'Pengguna dihapus', message: `${toDelete.name} tidak bisa masuk lagi.` })
            setToDelete(null)
          }}
        >
          Akun <span className="font-semibold">{toDelete.name}</span> akan dihapus dan tidak bisa masuk lagi. Tindakan ini tidak bisa dibatalkan.
        </ConfirmDialog>
      )}
    </div>
  )
}
