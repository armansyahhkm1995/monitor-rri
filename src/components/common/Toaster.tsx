import React from 'react'
import { TriangleAlert, OctagonAlert, X } from 'lucide-react'
import { useApp } from '../../context/AppContext'

export const Toaster: React.FC = () => {
  const { toasts, dismissToast } = useApp()
  if (toasts.length === 0) return null
  return (
    <div className="fixed top-28 right-4 z-50 flex w-[min(92vw,380px)] flex-col gap-2">
      {toasts.map((t) => {
        const critical = t.level === 'kritis'
        const Icon = critical ? OctagonAlert : TriangleAlert
        return (
          <div
            key={t.id}
            role={critical ? 'alert' : 'status'}
            className={`flex items-start gap-3 rounded-xl border bg-white p-3.5 shadow-lg ${critical ? 'border-rose-200' : 'border-amber-200'}`}
          >
            <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${critical ? 'text-rose-600' : 'text-amber-600'}`} aria-hidden />
            <div className="min-w-0 flex-1">
              <div className={`text-xs font-bold ${critical ? 'text-rose-700' : 'text-amber-700'}`}>{critical ? 'Kritis' : 'Peringatan'}</div>
              <p className="mt-0.5 text-xs leading-relaxed text-slate-700">{t.text}</p>
            </div>
            <button
              onClick={() => dismissToast(t.id)}
              aria-label="Tutup peringatan"
              className="shrink-0 rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )
      })}
    </div>
  )
}
