import React, { useState, useEffect } from 'react'
import { X, Eye, EyeOff } from 'lucide-react'
import type { AppUser } from '../../types'
import { useApp } from '../../context/AppContext'
import { useToast } from '../../context/ToastContext'

const input =
  'w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-800 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-blue-500'

export const AddEditUserModal: React.FC<{ isOpen: boolean; onClose: () => void; editingUser?: AppUser | null }> = ({
  isOpen,
  onClose,
  editingUser,
}) => {
  const { addUser, updateUser } = useApp()
  const { showSuccess } = useToast()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [nip, setNip] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [formError, setFormError] = useState('')

  useEffect(() => {
    setName(editingUser?.name ?? '')
    setEmail(editingUser?.email ?? '')
    setNip(editingUser?.nip ?? '')
    setPassword('')
    setShowPassword(false)
    setFormError('')
  }, [editingUser, isOpen])

  if (!isOpen) return null

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return setFormError('Nama pengguna wajib diisi.')
    if (!email.trim() && !nip.trim()) return setFormError('Isi minimal salah satu: Email atau NIP, agar pengguna dapat masuk.')
    if (!editingUser && password.length < 8) return setFormError('Kata sandi minimal 8 karakter.')
    if (editingUser && password && password.length < 8) return setFormError('Kata sandi minimal 8 karakter.')
    const r = editingUser
      ? updateUser(editingUser.id, { name, email, nip, password })
      : addUser({ name, email, nip: nip || undefined, password })
    if (!r.ok) return setFormError(r.reason ?? 'Gagal menyimpan pengguna.')
    showSuccess(editingUser ? 'Pengguna diperbarui' : 'Pengguna ditambahkan', `${name.trim()} berhasil disimpan.`)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs" onClick={onClose} />
      <div className="relative bg-white rounded-xl shadow-2xl border border-slate-200 max-w-md w-full p-6 z-10">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <h2 className="text-base font-bold text-slate-900">{editingUser ? editingUser.name : 'Tambah Pengguna Baru'}</h2>
          <button onClick={onClose} aria-label="Tutup" className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label htmlFor="u-name" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Nama Pengguna <span className="text-red-500">*</span>
            </label>
            <input id="u-name" value={name} onChange={(e) => { setName(e.target.value); setFormError('') }} placeholder="Contoh: pengguna 1" className={input} />
          </div>
          <div>
            <label htmlFor="u-email" className="block text-xs font-semibold text-slate-700 mb-1.5">Email Pengguna</label>
            <input id="u-email" type="email" value={email} onChange={(e) => { setEmail(e.target.value); setFormError('') }} placeholder="Contoh: pengguna1@rri.co.id" className={input} />
          </div>
          <div>
            <label htmlFor="u-nip" className="block text-xs font-semibold text-slate-700 mb-1.5">NIP Pengguna</label>
            <input id="u-nip" inputMode="numeric" value={nip} onChange={(e) => { setNip(e.target.value.replace(/\D/g, '')); setFormError('') }} placeholder="Contoh: 198804122015031001" className={input} />
          </div>
          <div>
            <label htmlFor="u-pass" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Kata Sandi {!editingUser && <span className="text-red-500">*</span>}
            </label>
            <div className="relative">
              <input
                id="u-pass"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                value={password}
                onChange={(e) => { setPassword(e.target.value); setFormError('') }}
                placeholder={editingUser ? 'Kosongkan jika tidak diubah' : 'Minimal 8 karakter'}
                className={`${input} pl-3.5 pr-10`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 rounded-md cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
          <div>
            <label htmlFor="u-role" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Peran Akses <span className="text-red-500">*</span>
            </label>
            <select id="u-role" value="admin" disabled className={`${input} bg-slate-50`}>
              <option value="admin">Administrator</option>
            </select>
            <p className="mt-1 text-[11px] text-slate-400">Peran lain akan tersedia pada tahap berikutnya.</p>
          </div>
          {formError && <p role="alert" className="text-xs text-red-600">{formError}</p>}
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer">
              Batal
            </button>
            <button type="submit" className="px-5 py-2 text-sm font-semibold text-white bg-[#1866EF] rounded-lg hover:bg-blue-700 shadow-sm cursor-pointer">
              Simpan
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
