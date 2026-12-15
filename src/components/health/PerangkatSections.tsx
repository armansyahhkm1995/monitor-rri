import React from 'react'
import { Card } from '../ui/card'
import { Badge } from '../ui/badge'
import type { Perangkat } from '../../lib/perangkat'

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

export const PerangkatSections: React.FC<{ p: Perangkat; showHardware: boolean; showNetwork: boolean }> = ({ p, showHardware, showNetwork }) => {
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
