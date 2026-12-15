import React, { useState } from 'react'
import type { Health } from '../../lib/lawo'
import { formatClock } from '../../lib/utils'
import { tempScale } from '../../lib/sumbu'
import { useElementWidth } from '../../hooks/useElementWidth'

const COLORS = ['#0066FF', '#10B981', '#F59E0B', '#8B5CF6', '#EC4899', '#14B8A6']

const CHART_HEIGHT_PX = 190
const HIT_WIDTH_PX = 24

export const TempChart: React.FC<{ history: Health['history']; limit: number }> = ({ history, limit }) => {
  const [tip, setTip] = useState<{ k: string; i: number; left: number; top: number } | null>(null)
  const { ref, width } = useElementWidth<HTMLDivElement>()
  const keys = Array.from(new Set(history.flatMap((h) => Object.keys(h.temps))))
  const all = history.flatMap((h) => Object.values(h.temps))
  if (history.length < 2 || all.length === 0)
    return <p className="text-xs text-slate-500">Belum cukup data. Riwayat suhu mulai terekam saat aplikasi PoCo Monitor berjalan.</p>

  const W = width, H = CHART_HEIGHT_PX, L = 28, R = 8, T = 8, B = 8
  const { lo, hi, ticks, showLimit } = tempScale(all, limit)
  const x = (i: number) => L + ((W - L - R) * i) / (history.length - 1)
  const y = (v: number) => H - B - ((H - T - B) * (v - lo)) / (hi - lo)
  const pointsOf = (k: string) => history.map((h, i) => (h.temps[k] === undefined ? '' : `${x(i)},${y(h.temps[k])}`)).filter(Boolean).join(' ')
  const latest = keys.map((k) => {
    const last = [...history].reverse().find((h) => h.temps[k] !== undefined)
    return { k, value: last ? last.temps[k] : null }
  })

  // Titik terdekat di sepanjang sumbu waktu yang punya nilai untuk port ini; sentuhan dan mouse memakai pointer events yang sama
  const showTip = (k: string) => (e: React.PointerEvent<SVGPolylineElement>) => {
    const box = e.currentTarget.ownerSVGElement!.getBoundingClientRect()
    let i = Math.round(((e.clientX - box.left - L) / (W - L - R)) * (history.length - 1))
    i = Math.min(history.length - 1, Math.max(0, i))
    while (history[i].temps[k] === undefined && i > 0) i--
    if (history[i].temps[k] === undefined) return
    setTip({ k, i, left: Math.min(W - 70, Math.max(70, e.clientX - box.left)), top: e.clientY - box.top })
  }

  return (
    <div>
      <div ref={ref} className="relative" onPointerDown={(e) => !(e.target as Element).hasAttribute('data-hit') && setTip(null)}>
        {W > 0 && (
          <svg width={W} height={H} className="block" role="img" aria-label="Grafik suhu modul MADI">
            {ticks.map((v) => (
              <g key={v}>
                <line x1={L} x2={W - R} y1={y(v)} y2={y(v)} stroke="#E2E8F0" />
                <text x={L - 5} y={y(v) + 3.5} fontSize="10" fill="#94A3B8" textAnchor="end">{v}</text>
              </g>
            ))}
            {showLimit && <line x1={L} x2={W - R} y1={y(limit)} y2={y(limit)} stroke="#EF4444" strokeDasharray="5 5" />}
            {keys.map((k, j) => (
              <g key={k}>
                <polyline fill="none" stroke={COLORS[j % COLORS.length]} strokeWidth="2" points={pointsOf(k)} />
                <polyline
                  data-hit=""
                  fill="none"
                  stroke="transparent"
                  strokeWidth={HIT_WIDTH_PX}
                  className="cursor-crosshair"
                  style={{ touchAction: 'pan-y' }}
                  points={pointsOf(k)}
                  onPointerDown={showTip(k)}
                  onPointerMove={showTip(k)}
                  onPointerLeave={(e) => e.pointerType === 'mouse' && setTip(null)}
                />
              </g>
            ))}
            {tip && history[tip.i].temps[tip.k] !== undefined && (
              <circle cx={x(tip.i)} cy={y(history[tip.i].temps[tip.k])} r="4" fill="#fff" stroke={COLORS[keys.indexOf(tip.k) % COLORS.length]} strokeWidth="2" pointerEvents="none" />
            )}
          </svg>
        )}
        {tip && (
          <div
            role="tooltip"
            className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full -mt-3 whitespace-nowrap rounded-md bg-slate-900 px-2.5 py-1.5 text-[11px] leading-tight text-white shadow-lg"
            style={{ left: tip.left, top: tip.top }}
          >
            <div className="font-semibold">Port {tip.k}</div>
            <div className="tabular-nums">{history[tip.i].temps[tip.k]} °C · {formatClock(history[tip.i].tMs)} WIB</div>
          </div>
        )}
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-slate-500">
        {keys.map((k, j) => (
          <span key={k} className="inline-flex items-center gap-1">
            <span className="inline-block h-1.5 w-1.5 rounded-full" style={{ background: COLORS[j % COLORS.length] }} aria-hidden />
            Port {k}
          </span>
        ))}
        <span className="inline-flex items-center gap-1">
          <span className="inline-block w-3 border-t border-dashed border-rose-500" aria-hidden />
          Batas {limit} °C{showLimit ? '' : ' (belum dekat)'}
        </span>
      </div>
      <ul className="mt-3 grid grid-cols-3 gap-2 sm:hidden" aria-label="Suhu terakhir per port">
        {latest.map(({ k, value }, j) => (
          <li key={k} className="rounded-lg border border-slate-200 px-2.5 py-1.5">
            <div className="flex items-center gap-1 text-[10px] text-slate-500">
              <span className="inline-block h-1.5 w-1.5 rounded-full" style={{ background: COLORS[j % COLORS.length] }} aria-hidden />
              Port {k}
            </div>
            <div className="mt-0.5 text-sm font-bold tabular-nums text-slate-900">{value === null ? '–' : `${value} °C`}</div>
          </li>
        ))}
      </ul>
    </div>
  )
}
