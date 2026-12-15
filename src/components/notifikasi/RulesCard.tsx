import React from 'react'
import { Card } from '../ui/card'
import { Input } from '../ui/input'
import { Select } from '../ui/select'
import { Switch } from '../ui/switch'
import { DEFAULT_CONFIG, validTime, type Config } from '../../lib/notifikasi'

const COOLDOWN_OPTIONS_MIN = [5, 10, 15, 30, 60]

interface RulesCardProps {
  config: Config
  onPatch: (patch: Partial<Omit<Config, 'recipients'>>) => void
}

export const RulesCard: React.FC<RulesCardProps> = ({ config, onPatch }) => {
  const isTimeValid = validTime(config.reportTime)
  return (
    <Card className="p-5 space-y-4">
      <h2 className="text-sm font-bold text-slate-900">Aturan pengiriman</h2>
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <label htmlFor="cooldown" className="text-sm text-slate-800">
            Jeda untuk gangguan yang sama
          </label>
          <p className="text-xs text-slate-500">Gangguan yang sama tidak dikirim ulang sebelum jeda habis.</p>
        </div>
        <Select id="cooldown" value={config.cooldownMin} onChange={(e) => onPatch({ cooldownMin: Number(e.target.value) })}>
          {COOLDOWN_OPTIONS_MIN.map((m) => (
            <option key={m} value={m}>
              {m} menit
            </option>
          ))}
        </Select>
      </div>
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm text-slate-800">Pengingat sekali</p>
          <p className="text-xs text-slate-500">Kirim satu pengingat bila gangguan belum pulih setelah jeda. Pesan pemulihan selalu dikirim.</p>
        </div>
        <Switch checked={config.reminder} onChange={(v) => onPatch({ reminder: v })} label="Pengingat sekali" />
      </div>
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm text-slate-800">Laporan status siaran harian</p>
          <p className="text-xs text-slate-500">Dikirim ke penerima yang laporan paginya aktif.</p>
        </div>
        <div className="flex items-center gap-2">
          <Input
            type="time"
            aria-label="Jam laporan"
            aria-invalid={!isTimeValid}
            className={`w-28 ${isTimeValid ? '' : 'border-rose-400'}`}
            value={config.reportTime}
            disabled={!config.reportEnabled}
            onChange={(e) => onPatch({ reportTime: e.target.value })}
          />
          <Switch checked={config.reportEnabled} onChange={(v) => onPatch({ reportEnabled: v })} label="Laporan status siaran harian" />
        </div>
      </div>
      {!isTimeValid && config.reportEnabled && <p className="text-xs text-rose-600">Jam tidak valid. Laporan memakai jam {DEFAULT_CONFIG.reportTime} WIB sampai diperbaiki.</p>}
      <p className="text-xs text-slate-400">Semua jam memakai WIB.</p>
    </Card>
  )
}
