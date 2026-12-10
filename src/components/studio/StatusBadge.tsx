import React from 'react'
import { WifiOff, Circle, Radio, TriangleAlert, Clock, VolumeX } from 'lucide-react'
import { Badge } from '../ui/badge'
import type { DerivedStatus, StudioStatus } from '../../lib/status'

export const STATUS_META: Record<
  StudioStatus,
  { label: string; icon: React.ComponentType<{ className?: string }>; variant: 'destructive' | 'secondary' | 'success' | 'warning'; border: string }
> = {
  tidak_terhubung: { label: 'Tidak terhubung', icon: WifiOff, variant: 'destructive', border: 'border-rose-300' },
  siaga: { label: 'Siaga', icon: Circle, variant: 'secondary', border: 'border-slate-200/90' },
  aktif: { label: 'Aktif', icon: Radio, variant: 'success', border: 'border-emerald-300' },
  perlu_perhatian: { label: 'Perlu perhatian', icon: TriangleAlert, variant: 'warning', border: 'border-amber-300' },
}

// Ikon + teks + warna: status tidak hanya dibedakan lewat warna
export const StatusBadge: React.FC<{ derived: DerivedStatus; showExtras?: boolean }> = ({ derived, showExtras = true }) => {
  const m = STATUS_META[derived.status]
  const Icon = m.icon
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <Badge variant={m.variant}>
        <Icon className="w-3 h-3" />
        {m.label}
      </Badge>
      {showExtras && derived.stale && (
        <Badge variant="outline" className="text-slate-500">
          <Clock className="w-3 h-3" />
          Data usang
        </Badge>
      )}
      {showExtras && derived.audio === 'tidak_tersedia' && derived.status !== 'tidak_terhubung' && (
        <Badge variant="outline" className="text-slate-500">
          <VolumeX className="w-3 h-3" />
          Audio tidak tersedia
        </Badge>
      )}
    </div>
  )
}
