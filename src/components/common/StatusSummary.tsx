import React from 'react'
import { LoaderCircle, Moon, OctagonAlert, ShieldCheck, TriangleAlert, WifiOff, type LucideIcon } from 'lucide-react'
import { Card } from '../ui/card'
import type { Overall, OverallLevel } from '../../lib/pantauan'

const META: Record<OverallLevel, { icon: LucideIcon; box: string; icon_: string; title: string }> = {
  aman: { icon: ShieldCheck, box: 'border-emerald-300 bg-emerald-50/60', icon_: 'text-emerald-600', title: 'text-emerald-900' },
  siaga: { icon: Moon, box: 'border-slate-200 bg-white', icon_: 'text-slate-400', title: 'text-slate-800' },
  perhatian: { icon: TriangleAlert, box: 'border-amber-300 bg-amber-50/70', icon_: 'text-amber-600', title: 'text-amber-900' },
  masalah: { icon: OctagonAlert, box: 'border-rose-300 bg-rose-50/70', icon_: 'text-rose-600', title: 'text-rose-900' },
  usang: { icon: WifiOff, box: 'border-rose-300 bg-rose-50/70', icon_: 'text-rose-600', title: 'text-rose-900' },
  menunggu: { icon: LoaderCircle, box: 'border-slate-200 bg-white', icon_: 'text-slate-400 animate-spin', title: 'text-slate-600' },
}

const MAX_REASONS = 3

export const StatusSummary: React.FC<{ overall: Overall }> = ({ overall }) => {
  const m = META[overall.level]
  const Icon = m.icon
  const shown = overall.reasons.slice(0, MAX_REASONS)
  const more = overall.reasons.length - shown.length
  return (
    <Card role="status" aria-live="polite" className={`flex items-start gap-3.5 border-2 px-4 py-3.5 sm:px-5 sm:py-4 ${m.box}`}>
      <Icon className={`mt-0.5 h-7 w-7 shrink-0 ${m.icon_}`} aria-hidden />
      <div className="min-w-0">
        <p className={`text-lg sm:text-xl font-bold leading-tight ${m.title}`}>{overall.title}</p>
        {shown.length > 0 && (
          <ul className="mt-1.5 space-y-0.5 text-sm text-slate-700">
            {shown.map((r) => (
              <li key={r}>{r}</li>
            ))}
            {more > 0 && <li className="text-slate-500">dan {more} lainnya</li>}
          </ul>
        )}
      </div>
    </Card>
  )
}
