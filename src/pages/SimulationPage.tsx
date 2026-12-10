import React from 'react'
import { FlaskConical, RotateCcw } from 'lucide-react'
import { Button } from '../components/ui/button'
import { Card } from '../components/ui/card'
import { Badge } from '../components/ui/badge'
import { useApp } from '../context/AppContext'
import { useToast } from '../context/ToastContext'
import type { Scenario } from '../types'

const SCENARIOS: { id: Scenario; label: string }[] = [
  { id: 'normal', label: 'Normal' },
  { id: 'hening', label: 'Hening' },
  { id: 'ember_putus', label: 'Ember+ putus' },
  { id: 'stream_gagal', label: 'Stream gagal' },
]

const Toggle: React.FC<{ on: boolean; label: string; desc: string; onChange: (v: boolean) => void }> = ({ on, label, desc, onChange }) => (
  <div className="flex items-center justify-between gap-4 py-3">
    <div>
      <div className="text-sm font-semibold text-slate-900">{label}</div>
      <div className="text-xs text-slate-500">{desc}</div>
    </div>
    <button
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => onChange(!on)}
      className={`relative w-11 h-6 rounded-full transition-colors shrink-0 ${on ? 'bg-emerald-500' : 'bg-slate-300'}`}
    >
      <span className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${on ? 'translate-x-5' : ''}`} />
    </button>
  </div>
)

export const SimulationPage: React.FC = () => {
  const { studios, scenarios, setScenario, resetSimulation, serverUp, setServerUp, danteUp, setDanteUp } = useApp()
  const { showInfo } = useToast()

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold text-[#1866EF] tracking-tight">Simulasi Kondisi</h1>
            <Badge variant="purple"><FlaskConical className="w-3 h-3" /> Khusus prototype</Badge>
          </div>
          <p className="text-sm text-slate-500 mt-1">Picu kondisi studio untuk melihat bagaimana dashboard bereaksi. Halaman ini tidak ada pada produk akhir.</p>
        </div>
        <Button variant="outline" size="sm" onClick={() => { resetSimulation(); showInfo('Simulasi direset', 'Semua studio dan koneksi kembali normal.') }}>
          <RotateCcw className="w-3.5 h-3.5 mr-1.5" /> Kembalikan semua ke normal
        </Button>
      </div>

      <Card className="p-5">
        <h2 className="text-sm font-bold text-slate-900">Koneksi global</h2>
        <div className="divide-y divide-slate-100">
          <Toggle on={serverUp} label="Server Monitor terhubung" desc="Matikan untuk melihat banner “koneksi terputus” dan data usang." onChange={setServerUp} />
          <Toggle on={danteUp} label="Dante Managed API tersedia" desc="Matikan untuk melihat Kesehatan Sistem tanpa data Dante; status studio tidak berubah." onChange={setDanteUp} />
        </div>
      </Card>

      <Card className="p-5">
        <h2 className="text-sm font-bold text-slate-900 mb-3">Skenario per studio</h2>
        <div className="space-y-3">
          {studios.filter((s) => s.enabled).map((s) => {
            const cur = scenarios[s.id] ?? 'normal'
            return (
              <div key={s.id} className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <span className="text-sm font-medium text-slate-800">{s.name}</span>
                <div className="flex flex-wrap gap-1.5" role="group" aria-label={`Skenario ${s.name}`}>
                  {SCENARIOS.map((sc) => (
                    <Button key={sc.id} size="sm" variant={cur === sc.id ? 'default' : 'outline'} aria-pressed={cur === sc.id} onClick={() => setScenario(s.id, sc.id)}>
                      {sc.label}
                    </Button>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
        <p className="mt-4 text-[11px] text-slate-400">“Hening” hanya memicu peringatan bila studio punya channel aktif dan berlangsung melewati durasi pada Ambang Peringatan.</p>
      </Card>
    </div>
  )
}
