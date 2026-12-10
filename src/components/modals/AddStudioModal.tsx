import React, { useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '../ui/dialog'
import { Button } from '../ui/button'
import { useApp } from '../../context/AppContext'
import { useToast } from '../../context/ToastContext'

const field = 'w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500'

export const AddStudioModal: React.FC<{ open: boolean; onClose: () => void }> = ({ open, onClose }) => {
  const { addStudio } = useApp()
  const { showSuccess } = useToast()
  const [f, setF] = useState({ name: '', emberPath: '', streamAddr: '' })
  const [err, setErr] = useState('')

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!f.name.trim()) return setErr('Nama studio wajib diisi.')
    addStudio({ name: f.name.trim(), emberPath: f.emberPath.trim(), streamAddr: f.streamAddr.trim() })
    showSuccess('Studio ditambahkan', `${f.name.trim()} ditambahkan dan langsung aktif.`)
    setF({ name: '', emberPath: '', streamAddr: '' })
    setErr('')
    onClose()
  }

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <form onSubmit={submit} className="space-y-3">
          <DialogHeader>
            <DialogTitle>Tambah studio</DialogTitle>
            <DialogDescription>Alamat berikut hanya contoh; pemetaan sebenarnya menunggu data dari tim proyek.</DialogDescription>
          </DialogHeader>
          {(
            [
              ['name', 'Nama studio', 'Studio 7'],
              ['emberPath', 'Path Ember+', '1.7.1'],
              ['streamAddr', 'Alamat stream AES67', '239.69.1.7'],
            ] as const
          ).map(([k, label, ph]) => (
            <div key={k}>
              <label htmlFor={`s-${k}`} className="block text-xs font-semibold text-slate-800 mb-1">{label}</label>
              <input
                id={`s-${k}`}
                value={f[k]}
                placeholder={ph}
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
