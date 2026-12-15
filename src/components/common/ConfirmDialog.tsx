import React from 'react'
import { Button } from '../ui/button'

interface ConfirmDialogProps {
  title: string
  confirmLabel: string
  onClose: () => void
  onConfirm: () => void
  children: React.ReactNode
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({ title, confirmLabel, onClose, onConfirm, children }) => (
  <div role="dialog" aria-modal="true" aria-label={title} className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
    <div className="bg-white rounded-xl border border-slate-200 shadow-2xl w-full max-w-sm p-6">
      <h2 className="text-base font-bold text-slate-900">{title}</h2>
      <p className="mt-2 text-sm text-slate-600">{children}</p>
      <div className="mt-5 flex justify-end gap-3">
        <Button variant="outline" size="sm" onClick={onClose}>
          Batal
        </Button>
        <Button variant="destructive" size="sm" onClick={onConfirm}>
          {confirmLabel}
        </Button>
      </div>
    </div>
  </div>
)
