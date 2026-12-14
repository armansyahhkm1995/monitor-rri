import React from 'react'
import { Circle, Radio, TriangleAlert, Unplug, Clock } from 'lucide-react'
import { Badge } from '../ui/badge'
import type { RoomView } from '../../lib/lawo'

export const STATUS_META: Record<
  RoomView,
  { label: string; hint: string; durationLabel: string; icon: React.ComponentType<{ className?: string }>; variant: 'secondary' | 'success' | 'warning' | 'destructive'; border: string }
> = {
  aktif: { label: 'Aktif', hint: 'Ada suara', durationLabel: 'Ada suara selama', icon: Radio, variant: 'success', border: 'border-emerald-300' },
  siaga: { label: 'Belum ada suara', hint: 'Terbaca normal, belum ada suara', durationLabel: 'Belum ada suara selama', icon: Circle, variant: 'secondary', border: 'border-slate-200/90' },
  perlu_perhatian: { label: 'Terputus', hint: 'Tadinya bersuara, kini hening', durationLabel: 'Terputus selama', icon: TriangleAlert, variant: 'destructive', border: 'border-rose-300' },
  tidak_terhubung: { label: 'Tidak terbaca', hint: 'Level audio tidak bisa dibaca', durationLabel: 'Tidak terbaca', icon: Unplug, variant: 'warning', border: 'border-amber-300' },
}

// Ikon + teks + warna: status tidak hanya dibedakan lewat warna
export const StatusBadge: React.FC<{ status: RoomView; stale?: boolean }> = ({ status, stale = false }) => {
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
