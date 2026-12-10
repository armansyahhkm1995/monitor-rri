import React from 'react'
import { Card } from '../components/ui/card'
import { Badge } from '../components/ui/badge'
import { useApp } from '../context/AppContext'
import { formatDateTime } from '../lib/utils'

export const ConnectionPage: React.FC = () => {
  const { auditLog, danteUp, serverUp } = useApp()
  const conns = [
    { name: 'Server Monitor', addr: 'monitor-server.rri.local (contoh)', ok: serverUp },
    { name: 'Dante Managed API', addr: 'ddm.rri.local (contoh)', ok: danteUp },
    { name: 'Power Core (Ember+)', addr: 'powercore.rri.local:9000 (contoh)', ok: serverUp },
    { name: 'Stream audio AES67', addr: '239.69.x.x (contoh)', ok: serverUp },
  ]
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-[#1866EF] tracking-tight">Koneksi & Audit Log</h1>
        <p className="text-sm text-slate-500 mt-1">Alamat sambungan dan jejak aktivitas administrator. Alamat pada prototype hanya contoh.</p>
      </div>
      <Card className="p-5">
        <h2 className="text-sm font-bold text-slate-900 mb-3">Koneksi</h2>
        <ul className="divide-y divide-slate-100">
          {conns.map((c) => (
            <li key={c.name} className="py-2.5 flex items-center justify-between gap-3 text-xs">
              <div>
                <div className="font-medium text-slate-800">{c.name}</div>
                <div className="text-slate-400">{c.addr}</div>
              </div>
              <Badge variant={c.ok ? 'success' : 'destructive'}>{c.ok ? 'Terhubung' : 'Terputus'}</Badge>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-[11px] text-slate-400">Kunci API tidak pernah ditampilkan di dashboard.</p>
      </Card>
      <Card className="p-5">
        <h2 className="text-sm font-bold text-slate-900 mb-3">Audit log</h2>
        {auditLog.length === 0 ? (
          <p className="text-xs text-slate-500">Belum ada aktivitas.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="text-slate-500">
                <tr>
                  <th className="text-left font-semibold py-2 pr-4">Waktu (WIB)</th>
                  <th className="text-left font-semibold py-2 pr-4">Pengguna</th>
                  <th className="text-left font-semibold py-2 pr-4">Kategori</th>
                  <th className="text-left font-semibold py-2">Detail</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {auditLog.slice(0, 50).map((a) => (
                  <tr key={a.id}>
                    <td className="py-2 pr-4 tabular-nums text-slate-600 whitespace-nowrap">{formatDateTime(a.at)}</td>
                    <td className="py-2 pr-4 text-slate-800">{a.user}</td>
                    <td className="py-2 pr-4"><Badge variant="outline">{a.category}</Badge></td>
                    <td className="py-2 text-slate-600">{a.detail}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  )
}
