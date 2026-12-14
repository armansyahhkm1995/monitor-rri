import React, { useState } from 'react'
import { Edit3, Eye, EyeOff, UserPlus, X } from 'lucide-react'
import { Input } from '../ui/input'
import { Button } from '../ui/button'
import type { Account, AccountInput } from '../../lib/auth'
import { MIN_PASSWORD_LENGTH } from '../../lib/auth'
import { PERMISSION_GROUPS, type Permission, type Role } from '../../lib/izin'

interface Props {
  /** null = akun baru */
  editing: Account | null
  /** Mengembalikan pesan galat, atau null bila berhasil (modal ditutup oleh pemanggil) */
  onSave: (input: AccountInput) => string | null
  onClose: () => void
}

const Label: React.FC<{ children: React.ReactNode; required?: boolean }> = ({ children, required }) => (
  <label className="block text-xs font-semibold text-slate-800 mb-1">
    {children} {required && <span className="text-rose-500">*</span>}
  </label>
)

/** Dipasang dengan `key` akun yang diedit, jadi isian selalu mulai dari data akun itu. */
export const UserFormModal: React.FC<Props> = ({ editing, onSave, onClose }) => {
  const [name, setName] = useState(editing?.name ?? '')
  const [email, setEmail] = useState(editing?.email ?? '')
  const [nip, setNip] = useState(editing?.nip ?? '')
  const [password, setPassword] = useState('')
  const [isPasswordShown, setIsPasswordShown] = useState(false)
  const [role, setRole] = useState<Role>(editing?.role ?? 'user')
  // Pengguna baru mulai dengan akses ke semua tab (keputusan produk); admin bisa mengurangi
  const [permissions, setPermissions] = useState<Permission[]>(() =>
    editing ? editing.permissions : PERMISSION_GROUPS.flatMap((g) => g.items.map((i) => i.id)),
  )
  const [error, setError] = useState<string | null>(null)

  const toggle = (id: Permission) => setPermissions((cur) => (cur.includes(id) ? cur.filter((p) => p !== id) : [...cur, id]))

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    setError(onSave({ name, email, nip, password, role, permissions }))
  }

  return (
    <div role="dialog" aria-modal="true" aria-label={editing ? 'Edit Pengguna' : 'Tambah Pengguna Baru'} className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xl w-full max-w-2xl max-h-[92vh] flex flex-col overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              {editing ? <Edit3 className="w-4 h-4" /> : <UserPlus className="w-4 h-4" />}
            </div>
            <h2 className="text-base font-bold text-slate-900">{editing ? 'Edit Pengguna' : 'Tambah Pengguna Baru'}</h2>
          </div>
          <button type="button" onClick={onClose} aria-label="Tutup" className="text-slate-400 hover:text-slate-600 p-1 rounded-md cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={submit} className="flex flex-col min-h-0">
          <div className="p-6 space-y-4 overflow-y-auto">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label required>Nama Pengguna</Label>
                <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Contoh: Budi Prasetyo" className="h-9 text-xs" />
              </div>
              <div>
                <Label required>Email Pengguna</Label>
                <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="budi.prasetyo@rri.co.id" className="h-9 text-xs" />
              </div>
              <div>
                <Label>NIP</Label>
                <Input inputMode="numeric" value={nip} onChange={(e) => setNip(e.target.value)} placeholder="Opsional" className="h-9 text-xs" />
              </div>
              <div>
                <Label required={!editing}>Kata Sandi</Label>
                <div className="relative">
                  <Input
                    type={isPasswordShown ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={editing ? 'Kosongkan jika tidak diubah' : `Minimal ${MIN_PASSWORD_LENGTH} karakter`}
                    className="h-9 text-xs pr-9"
                  />
                  <button
                    type="button"
                    onClick={() => setIsPasswordShown((v) => !v)}
                    aria-label={isPasswordShown ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    {isPasswordShown ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </div>

            <div>
              <Label>Peran Akses</Label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as Role)}
                className="w-full h-9 px-3 text-xs border border-slate-200 rounded-lg text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-[#0066FF]"
              >
                <option value="user">Pengguna biasa</option>
                <option value="admin">Administrator</option>
              </select>
            </div>

            <fieldset>
              <legend className="text-xs font-semibold text-slate-800 mb-2">Izin akses</legend>
              {role === 'admin' ? (
                <p className="rounded-lg border border-blue-100 bg-blue-50/60 px-3 py-2.5 text-xs text-slate-600">
                  Administrator memegang semua izin dan bisa mengelola pengguna. Izin tidak bisa dikurangi.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {PERMISSION_GROUPS.map((g) => {
                    const tabOn = permissions.includes(`${g.page}.lihat` as Permission)
                    return (
                      <div key={g.page} className="rounded-lg border border-slate-200 p-3">
                        <p className="text-xs font-bold text-slate-900 mb-2">{g.title}</p>
                        <div className="space-y-2">
                          {g.items.map((it) => {
                            const isTabItem = it.id.endsWith('.lihat')
                            const disabled = !isTabItem && !tabOn
                            return (
                              <label key={it.id} className={`flex items-start gap-2 text-xs ${disabled ? 'opacity-50' : 'cursor-pointer'}`}>
                                <input
                                  type="checkbox"
                                  className="mt-0.5 h-3.5 w-3.5 accent-[#1866EF]"
                                  checked={permissions.includes(it.id)}
                                  disabled={disabled}
                                  onChange={() => toggle(it.id)}
                                />
                                <span>
                                  <span className="block font-medium text-slate-800">{it.label}</span>
                                  <span className="block text-[11px] text-slate-400">{it.hint}</span>
                                </span>
                              </label>
                            )
                          })}
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </fieldset>

            {error && (
              <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                {error}
              </p>
            )}
          </div>

          <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-slate-100 shrink-0">
            <Button type="button" variant="outline" size="sm" onClick={onClose}>
              Batal
            </Button>
            <Button type="submit" size="sm">
              {editing ? 'Simpan Perubahan' : 'Tambah Pengguna'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
