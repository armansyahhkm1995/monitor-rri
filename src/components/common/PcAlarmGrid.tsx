import React from 'react'
import { Badge } from '../ui/badge'
import { Card } from '../ui/card'
import type { PcAlarm } from '../../lib/pantauan'

export const PcAlarmGrid: React.FC<{ alarms: PcAlarm[] }> = ({ alarms }) => (
  <Card className="p-5">
    <h2 className="text-sm font-bold text-slate-900 mb-3">Alarm Power Core</h2>
    <ul className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
      {alarms.map((a) => {
        const st = a.ok === true ? { label: 'Normal', variant: 'success' as const } : a.ok === false ? { label: 'Gangguan', variant: 'destructive' as const } : { label: 'Tidak pasti', variant: 'warning' as const }
        return (
          <li key={a.name} className="rounded-lg border border-slate-200 px-3 py-2">
            <div className="text-[11px] text-slate-500 truncate">{a.name}</div>
            <div className="mt-1"><Badge variant={st.variant}>{st.label}</Badge></div>
          </li>
        )
      })}
    </ul>
  </Card>
)
