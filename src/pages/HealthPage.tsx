import React, { useState } from 'react'
import { Card } from '../components/ui/card'
import { Badge } from '../components/ui/badge'
import { useAuth } from '../context/AuthContext'
import { useApp } from '../context/AppContext'
import type { Health, PortKind } from '../lib/lawo'
import { formatClock } from '../lib/utils'
import type { Perangkat } from '../lib/perangkat'
import { PcAlarmGrid } from '../components/common/PcAlarmGrid'
import { tempScale } from '../lib/sumbu'
import { useElementWidth } from '../hooks/useElementWidth'

const PORT_BADGE: Record<PortKind, { label: string; variant: 'success' | 'destructive' | 'outline' }> = {
  normal: { label: 'Normal', variant: 'success' },
  gangguan: { label: 'Gangguan', variant: 'destructive' },
  suhu_tinggi: { label: 'Suhu tinggi', variant: 'destructive' },
  tidak_dipakai: { label: 'Tidak dipakai', variant: 'outline' },
}

const COLORS = ['#0066FF', '#10B981', '#F59E0B', '#8B5CF6', '#EC4899', '#14B8A6']

const Tile: React.FC<{ label: string; value: string; tone?: string; children?: React.ReactNode }> = ({ label, value, tone = 'text-slate-900', children }) => (
  <Card className="p-4">
    <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">{label}</div>
    <div className={`mt-2 text-2xl font-bold tabular-nums ${tone}`}>{value}</div>
    {children}
  </Card>
)

const FreeBar: React.FC<{ pct: number | null; min: number }> = ({ pct, min }) => (
  <>
    <div className="mt-2 h-1.5 rounded-full bg-slate-100 overflow-hidden">
      <div className={`h-full rounded-full ${pct !== null && pct <= min ? 'bg-amber-400' : 'bg-emerald-500'}`} style={{ width: `${pct ?? 0}%` }} />
    </div>
    <div className="mt-1 text-[11px] text-slate-400">minimum {min}%</div>
  </>
)

const CHART_HEIGHT_PX = 190
const HIT_WIDTH_PX = 24

const TempChart: React.FC<{ history: Health['history']; limit: number }> = ({ history, limit }) => {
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

const Stat: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div className="rounded-lg border border-slate-200 px-3 py-2">
    <div className="text-[11px] text-slate-500">{label}</div>
    <div className="mt-0.5 text-lg font-bold tabular-nums text-slate-900">{value}</div>
  </div>
)

const SimpleTable: React.FC<{ head: string[]; rows: React.ReactNode[][]; empty: string }> = ({ head, rows, empty }) => (
  <div className="overflow-x-auto">
    <table className="w-full text-xs">
      <thead>
        <tr className="text-left text-slate-400">
          {head.map((h) => (
            <th key={h} className="py-2 pr-4 font-medium whitespace-nowrap">{h}</th>
          ))}
        </tr>
      </thead>
      <tbody className="divide-y divide-slate-100">
        {rows.length === 0 && (
          <tr><td colSpan={head.length} className="py-4 text-slate-500">{empty}</td></tr>
        )}
        {rows.map((r, i) => (
          <tr key={i} className="text-slate-700">
            {r.map((c, j) => (
              <td key={j} className="py-2 pr-4 whitespace-nowrap">{c}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
)

const PerangkatSections: React.FC<{ p: Perangkat; showHardware: boolean; showNetwork: boolean }> = ({ p, showHardware, showNetwork }) => {
  const yn = (v: boolean) => (v ? 'Ya' : 'Tidak')
  return (
    <>
      {showHardware && (
      <Card className="p-5">
        <h2 className="text-sm font-bold text-slate-900 mb-3">Tegangan, suhu, dan kipas</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-2">
          {p.voltages.map((v) => (
            <Stat key={v.label} label={v.label} value={`${v.volt.toFixed(2)} V`} />
          ))}
          {p.temps.map((t) => (
            <Stat key={t.label} label={t.label} value={`${t.tempC} °C`} />
          ))}
          {p.fans.map((f) => (
            <Stat key={f.label} label={f.label} value={`${f.rpm} rpm`} />
          ))}
        </div>
        <p className="mt-3 text-xs text-slate-500">Perangkat tidak memberi batas normal untuk nilai ini, jadi tidak ada penilaian otomatis.</p>
      </Card>
      )}

      <div className={`grid grid-cols-1 gap-4 ${showHardware && showNetwork ? 'lg:grid-cols-2' : ''}`}>
        {showHardware && (
        <Card className="p-5">
          <h2 className="text-sm font-bold text-slate-900 mb-3">Kartu I/O</h2>
          <SimpleTable
            head={['Slot', 'Kartu', 'Suhu', 'Firmware']}
            empty="Belum ada data kartu."
            rows={p.cards.map((c) => [c.slot, c.name, c.tempC === null ? '–' : `${c.tempC} °C`, c.firmware || '–'])}
          />
        </Card>
        )}
        {showNetwork && (
        <Card className="p-5">
          <h2 className="text-sm font-bold text-slate-900 mb-3">Sinkronisasi{p.clock?.rate ? ` · ${p.clock.rate}` : ''}</h2>
          <SimpleTable
            head={['Sumber clock', 'Diaktifkan', 'Terdeteksi', 'Dipakai']}
            empty="Belum ada data clock."
            rows={(p.clock?.sources ?? []).map((s) => [s.name, yn(s.enabled), yn(s.detected), s.active ? <Badge key="a" variant="success">Dipakai</Badge> : '–'])}
          />
        </Card>
        )}
      </div>

      {showNetwork && (
      <Card className="p-5">
        <h2 className="text-sm font-bold text-slate-900 mb-3">Port jaringan</h2>
        <SimpleTable
          head={['Port', 'Alamat', 'Sambungan', 'Kecepatan']}
          empty="Belum ada data port jaringan."
          rows={p.network.map((n) => [n.port, n.address || '–', n.up ? <Badge key="u" variant="success">Tersambung</Badge> : <Badge key="d" variant="outline">Putus</Badge>, n.speed || '–'])}
        />
      </Card>
      )}
    </>
  )
}

export const HealthPage: React.FC = () => {
  const { health, alarms, limits, pantauan, perangkat } = useApp()
  const { can } = useAuth()
  const showSummary = can('kesehatan.ringkasan')
  const showMadi = can('kesehatan.madi')
  const showHardware = can('kesehatan.perangkat')
  const showNetwork = can('kesehatan.jaringan')

  if (health === null)
    return <Card className="p-10 text-center text-sm text-slate-500">Menunggu data perangkat dari PoCo Monitor…</Card>

  const used = health.ports.filter((p) => p.configured)
  const good = used.filter((p) => p.status.kind === 'normal')
  const temps = health.ports.map((p) => p.tempC).filter((t): t is number => t !== null)
  const maxT = temps.length ? Math.max(...temps) : null
  const critical = alarms.some((a) => a.level === 'kritis')
  const overall = !health.online ? { label: 'Offline', variant: 'destructive' as const } : critical ? { label: 'Ada gangguan', variant: 'destructive' as const } : alarms.length ? { label: 'Ada peringatan', variant: 'warning' as const } : { label: 'Normal', variant: 'success' as const }
  const dash = (v: string) => v || '–'

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#1866EF] tracking-tight">Kesehatan Perangkat</h1>
          <p className="text-sm text-slate-500 mt-1">{health.title || 'Lawo Power Core'}</p>
        </div>
        {showSummary && <Badge variant={overall.variant}>{overall.label}</Badge>}
      </div>

      {can('transmisi.alarm_pc') && pantauan && pantauan.alarms.length > 0 && <PcAlarmGrid alarms={pantauan.alarms} />}

      {showSummary && alarms.length > 0 && (
        <div className="space-y-2">
          {alarms.map((a, i) => (
            <div key={i} role="alert" className={`rounded-lg border-l-4 px-3 py-2 text-xs ${a.level === 'kritis' ? 'border-rose-500 bg-rose-50 text-rose-800' : 'border-amber-400 bg-amber-50 text-amber-800'}`}>
              {a.text}
            </div>
          ))}
        </div>
      )}

      {showSummary && (
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Tile label="Port MADI normal" value={used.length ? `${good.length} / ${used.length}` : '–'} tone={good.length < used.length ? 'text-rose-600' : 'text-slate-900'} />
        <Tile label="Suhu MADI tertinggi" value={maxT === null ? '–' : `${maxT} °C`} tone={maxT !== null && maxT >= limits.tempC ? 'text-rose-600' : 'text-slate-900'}>
          <div className="mt-1 text-[11px] text-slate-400">batas {limits.tempC} °C</div>
        </Tile>
        <Tile label="NVRAM kosong" value={health.nvramFreePct === null ? '–' : `${health.nvramFreePct}%`}>
          <FreeBar pct={health.nvramFreePct} min={limits.nvramMin} />
        </Tile>
        <Tile label="SD card kosong" value={health.sdFreePct === null ? '–' : `${health.sdFreePct}%`}>
          <FreeBar pct={health.sdFreePct} min={limits.sdMin} />
        </Tile>
      </div>
      )}

      {(showHardware || showNetwork) &&
        (perangkat ? (
          <PerangkatSections p={perangkat} showHardware={showHardware} showNetwork={showNetwork} />
        ) : (
          <Card className="p-5 text-xs text-slate-500">Tegangan, suhu, kipas, kartu I/O, dan port jaringan belum tersedia dari sumber data ini.</Card>
        ))}

      {showMadi && (
      <Card className="p-5">
        <h2 className="text-sm font-bold text-slate-900 mb-3">Port MADI</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="text-left text-slate-400">
                {['Port', 'Lokasi', 'Status', 'Terdeteksi', 'SFP', 'Sinyal', 'Suhu', 'Mode'].map((h) => (
                  <th key={h} className="py-2 pr-4 font-medium whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {health.ports.length === 0 && (
                <tr><td colSpan={8} className="py-4 text-slate-500">Belum ada data port.</td></tr>
              )}
              {health.ports.map((p) => {
                const b = PORT_BADGE[p.status.kind]
                const yn = (v: boolean) => (v ? <span className="text-emerald-600">Ya</span> : <span className={p.configured ? 'text-rose-600 font-semibold' : 'text-slate-400'}>Tidak</span>)
                return (
                  <tr key={p.nr} className="text-slate-700">
                    <td className="py-2 pr-4 tabular-nums">{p.nr}</td>
                    <td className="py-2 pr-4">{dash(p.location)}</td>
                    <td className="py-2 pr-4"><span title={p.status.reason}><Badge variant={b.variant}>{b.label}</Badge></span></td>
                    <td className="py-2 pr-4">{yn(p.detected)}</td>
                    <td className="py-2 pr-4">{yn(p.sfp)}</td>
                    <td className="py-2 pr-4">{yn(p.signal)}</td>
                    <td className={`py-2 pr-4 tabular-nums ${p.tempC !== null && p.tempC >= limits.tempC ? 'text-rose-600 font-semibold' : ''}`}>{p.tempC === null ? '–' : `${p.tempC} °C`}</td>
                    <td className="py-2 pr-4 text-slate-500">{p.modes.join(', ') || '–'}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </Card>

      )}

      {showMadi && (
      <Card className="p-5">
        <h2 className="text-sm font-bold text-slate-900 mb-3">Suhu modul MADI (°C)</h2>
        <TempChart history={health.history} limit={limits.tempC} />
      </Card>
      )}

      <div className={`grid grid-cols-1 gap-4 ${showHardware && showNetwork ? 'md:grid-cols-2' : ''}`}>
        {showHardware && (
        <Card className="p-5">
          <h2 className="text-sm font-bold text-slate-900 mb-3">Perangkat dan pemantauan</h2>
          <dl className="grid grid-cols-[max-content_1fr] gap-x-6 gap-y-2 text-xs">
            <dt className="text-slate-400">Jam perangkat</dt><dd className="text-slate-700 tabular-nums">{dash(health.deviceClock)}</dd>
            <dt className="text-slate-400">Pengambilan data</dt><dd className="text-slate-700">{health.fetchOk} berhasil, {health.fetchFail} gagal</dd>
          </dl>
        </Card>
        )}
        {showNetwork && (
        <Card className="p-5">
          <h2 className="text-sm font-bold text-slate-900 mb-3">Jaringan dan sinkronisasi</h2>
          <dl className="grid grid-cols-[max-content_1fr] gap-x-6 gap-y-2 text-xs">
            <dt className="text-slate-400">Klien Netcom terkonfigurasi</dt><dd className="text-slate-700">{health.network.configured}</dd>
            <dt className="text-slate-400">Koneksi keluar</dt><dd className="text-slate-700">{health.network.outgoing}</dd>
            <dt className="text-slate-400">Koneksi masuk</dt><dd className="text-slate-700">{health.network.incoming}</dd>
            <dt className="text-slate-400">PTP / RAVENNA</dt>
            <dd className="text-slate-700">{health.ptp ? `Selisih ${dash(health.ptp.diff)}, koreksi ${dash(health.ptp.correction)}` : 'Tidak aktif atau tidak ada data'}</dd>
          </dl>
        </Card>
        )}
      </div>

    </div>
  )
}
