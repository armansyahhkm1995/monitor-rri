import React from 'react'
import { Circle, Radio, TriangleAlert, Clock } from 'lucide-react'
import { Badge } from '../ui/badge'
import type { StudioStatus } from '../../lib/lawo'

export const STATUS_META: Record<
  StudioStatus,
  { label: string; icon: React.ComponentType<{ className?: string }>; variant: 'secondary' | 'success' | 'warning'; border: string }
> = {
  aktif: { label: 'Aktif', icon: Radio, variant: 'success', border: 'border-emerald-300' },
  tidak_aktif: { label: 'Tidak aktif', icon: Circle, variant: 'secondary', border: 'border-slate-200/90' },
  tidak_diketahui: { label: 'Tidak diketahui', icon: TriangleAlert, variant: 'warning', border: 'border-amber-300' },
}

// Ikon + teks + warna: status tidak hanya dibedakan lewat warna
export const StatusBadge: React.FC<{ status: StudioStatus; stale?: boolean }> = ({ status, stale = false }) => {
  const m = STATUS_META[status]
  const Icon = m.icon
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <Badge variant={m.variant}>
        <Icon className="w-3 h-3" />
        {m.label}
      </Badge>
      {stale && (
        <Badge variant="outline" className="text-slate-500">
          <Clock className="w-3 h-3" />
          Data usang
        </Badge>
      )}
    </div>
  )
}
