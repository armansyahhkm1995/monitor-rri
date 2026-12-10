import React from 'react'
import { Badge } from '../ui/badge'
import type { Studio } from '../../types'
import type { Runtime } from '../../sim/engine'

export const ChannelTable: React.FC<{ studio: Studio; runtime: Runtime }> = ({ studio, runtime }) => {
  if (!runtime.signals.emberConnected) {
    return (
      <div className="rounded-lg border border-dashed border-rose-200 bg-rose-50/50 p-6 text-center text-xs text-rose-600">
        Daftar channel tidak tersedia karena koneksi Ember+ terputus.
      </div>
    )
  }
  return (
    <div className="overflow-x-auto rounded-lg border border-slate-200">
      <table className="w-full text-xs">
        <thead className="bg-slate-50 text-slate-500">
          <tr>
            <th className="text-left font-semibold px-4 py-2.5">Nama channel</th>
            <th className="text-left font-semibold px-4 py-2.5">Status</th>
            <th className="text-right font-semibold px-4 py-2.5">Fader</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {studio.channels.map((c) => (
            <tr key={c.id}>
              <td className="px-4 py-2.5 font-medium text-slate-800">{c.name}</td>
              <td className="px-4 py-2.5">
                <Badge variant={c.on ? 'success' : 'secondary'}>{c.on ? 'Aktif' : 'Mati'}</Badge>
              </td>
              <td className="px-4 py-2.5 text-right tabular-nums text-slate-600">
                {c.on && c.faderDb !== null ? `${c.faderDb.toFixed(1)} dB` : '−∞'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
