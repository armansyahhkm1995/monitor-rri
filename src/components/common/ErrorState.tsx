import React from 'react'
import { Bug, FileQuestion, LockKeyhole, RotateCw, ShieldAlert, WifiOff } from 'lucide-react'
import { Button } from '../ui/button'
import { ERROR_CATALOG, type ErrorCode } from '../../lib/katalog'

const ICON: Record<ErrorCode, { icon: React.ElementType; color: string; bg: string }> = {
  401: { icon: LockKeyhole, color: 'text-amber-600', bg: 'bg-amber-50 border-amber-200' },
  403: { icon: ShieldAlert, color: 'text-rose-600', bg: 'bg-rose-50 border-rose-200' },
  404: { icon: FileQuestion, color: 'text-slate-500', bg: 'bg-slate-100 border-slate-200' },
  500: { icon: Bug, color: 'text-rose-600', bg: 'bg-rose-50 border-rose-200' },
  offline: { icon: WifiOff, color: 'text-slate-600', bg: 'bg-slate-100 border-slate-200' },
}

interface ErrorStateProps {
  code: ErrorCode
  /** Aksi utama. Bila kosong, kode 500 dan offline memuat ulang halaman, kode lain tanpa tombol. */
  onAction?: () => void
  /** Rincian teknis untuk tim (hanya kode 500) */
  detail?: string
  /** Tanpa tinggi minimum; untuk pratinjau di katalog */
  compact?: boolean
}

export const ErrorState: React.FC<ErrorStateProps> = ({ code, onAction, detail, compact = false }) => {
  const spec = ERROR_CATALOG.find((e) => e.code === code) ?? ERROR_CATALOG[3]
  const { icon: Icon, color, bg } = ICON[spec.code]
  const reloads = spec.code === 500 || spec.code === 'offline'
  const action = onAction ?? (reloads ? () => window.location.reload() : undefined)
  return (
    <div role="alert" className={`flex items-center justify-center p-6 ${compact ? '' : 'min-h-[60vh]'}`}>
      <div className="w-full max-w-md space-y-4 text-center">
        <div className={`mx-auto flex h-16 w-16 items-center justify-center rounded-full border ${bg}`}>
          <Icon className={`h-8 w-8 ${color}`} aria-hidden />
        </div>
        <p className="text-xs font-semibold tracking-wide text-slate-400">{spec.httpLabel}</p>
        <h2 className="text-lg font-bold text-slate-900">{spec.title}</h2>
        <p className="text-sm text-slate-500">{spec.description}</p>
        {detail && <pre className="max-h-28 overflow-auto rounded-lg border border-slate-200 bg-slate-50 p-3 text-left text-[11px] text-rose-700">{detail}</pre>}
        {action && (
          <Button onClick={action}>
            {reloads && <RotateCw className="mr-1.5 h-4 w-4" aria-hidden />}
            {spec.actionLabel}
          </Button>
        )}
      </div>
    </div>
  )
}
