import React, { useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '../ui/dialog'
import { Button } from '../ui/button'
import { useApp } from '../../context/AppContext'
import { useToast } from '../../context/ToastContext'

const field = 'w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500'

export const AddUserModal: React.FC<{ open: boolean; onClose: () => void }> = ({ open, onClose }) => {
  const { addUser } = useApp()
  const { showSuccess } = useToast()
  const [f, setF] = useState({ name: '', email: '', nip: '', password: '' })
  const [err, setErr] = useState('')

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const r = addUser({ name: f.name, email: f.email, nip: f.nip || undefined, password: f.password })
    if (!r.ok) return setErr(r.reason ?? 'Gagal menambahkan pengguna.')
    showSuccess('Pengguna ditambahkan', `${f.name} berhasil ditambahkan sebagai Admin.`)
    setF({ name: '', email: '', nip: '', password: '' })
    setErr('')
    onClose()
  }

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <form onSubmit={submit} className="space-y-3">
          <DialogHeader>
            <DialogTitle>Tambah pengguna</DialogTitle>
            <DialogDescription>Role selain Admin akan tersedia pada tahap berikutnya.</DialogDescription>
          </DialogHeader>
          {(['name', 'email', 'nip', 'password'] as const).map((k) => (
            <div key={k}>
              <label htmlFor={`u-${k}`} className="block text-xs font-semibold text-slate-800 mb-1">
                {{ name: 'Nama lengkap', email: 'Email', nip: 'NIP (opsional)', password: 'Kata sandi' }[k]}
              </label>
              <input
                id={`u-${k}`}
                type={k === 'password' ? 'password' : 'text'}
                value={f[k]}
                onChange={(e) => {
                  setF({ ...f, [k]: e.target.value })
                  setErr('')
                }}
                className={field}
              />
            </div>
          ))}
          {err && <p role="alert" className="text-xs text-red-600">{err}</p>}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>Batal</Button>
            <Button type="submit">Simpan</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
