import React, { useState } from 'react'
import { Sliders } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { DEFAULT_HEALTH_LIMITS, LIMIT_RANGES, parseLimits, type LimitKey } from '../lib/lawo'

const METRICS: { id: LimitKey; name: string; description: string; unit: string }[] = [
  {
    id: 'tempC',
    name: '1. Batas Suhu Modul MADI',
    description:
      'Tentukan suhu modul MADI (dalam °C) yang dianggap terlalu tinggi. Port yang suhunya mencapai batas ini ditandai Suhu tinggi dan memicu peringatan kritis.',
    unit: '°C',
  },
  {
    id: 'nvramMin',
    name: '2. Minimum Sisa NVRAM',
    description:
      'Tentukan persentase ruang kosong NVRAM (memori konfigurasi) pada Power Core. Bila sisa ruang sama atau di bawah batas ini, sistem memicu peringatan.',
    unit: '%',
  },
  {
    id: 'sdMin',
    name: '3. Minimum Sisa SD Card',
    description:
      'Tentukan persentase ruang kosong pada SD card Power Core. Bila sisa ruang sama atau di bawah batas ini, sistem memicu peringatan.',
    unit: '%',
  },
]

const noteOf = (id: LimitKey) => `Standar: ${DEFAULT_HEALTH_LIMITS[id]} ${id === 'tempC' ? '°C' : '%'}`
const toText = (l: Record<LimitKey, number>): Record<LimitKey, string> => ({ tempC: String(l.tempC), nvramMin: String(l.nvramMin), sdMin: String(l.sdMin) })

export const SettingsPage: React.FC = () => {
  const { limits, setLimits } = useApp()
  const [v, setV] = useState<Record<LimitKey, string>>(() => toText(limits))
  const [msg, setMsg] = useState<{ kind: 'ok' | 'error' | 'info'; text: string } | null>(null)

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault()
    const r = parseLimits(v)
    if (!r.ok) return setMsg({ kind: 'error', text: r.error })
    setLimits(r.value)
    setMsg({ kind: 'ok', text: 'Konfigurasi disimpan. Perubahan berlaku langsung di browser ini.' })
  }

  const handleReset = () => {
    setV(toText(DEFAULT_HEALTH_LIMITS))
    setMsg({ kind: 'info', text: 'Isian dikembalikan ke pengaturan awal (belum disimpan).' })
  }

  const tone = { ok: 'border-emerald-200 bg-emerald-50 text-emerald-800', error: 'border-rose-200 bg-rose-50 text-rose-800', info: 'border-blue-200 bg-blue-50 text-blue-800' }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-blue-700 tracking-tight">Konfigurasi Ambang Batas</h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-3xl leading-relaxed">
          Kelola parameter ambang batas (threshold) kesehatan perangkat Power Core. Nilai disimpan di browser ini saja. Ambang status studio
          (aktif atau tidak aktif) diatur di aplikasi PoCo Monitor.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-5">
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-5 sm:p-7 space-y-6">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Sliders className="w-5 h-5 text-blue-600" />
              <h2 className="text-sm sm:text-base font-bold text-slate-900">Parameter Ambang Batas (Threshold) Perangkat</h2>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed max-w-3xl">
              Tentukan batas yang dipakai sistem untuk menilai kondisi perangkat. Jika kondisi perangkat melewati ambang batas yang ditetapkan,
              sistem akan memunculkan peringatan di Dashboard dan halaman Kesehatan Perangkat.
            </p>
          </div>

          <div className="space-y-3.5 pt-1">
            {METRICS.map((m) => (
              <div
                key={m.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 sm:p-5 rounded-xl border border-slate-200 bg-white hover:border-blue-200 hover:shadow-xs transition-all"
              >
                <div className="max-w-2xl space-y-1">
                  <h3 className="text-sm font-bold text-slate-900">
                    <label htmlFor={m.id}>{m.name}</label>
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{m.description}</p>
                </div>
                <div className="flex items-center gap-3 sm:self-center self-end shrink-0">
                  <div className="text-right hidden md:block">
                    <span className="text-xs font-medium text-slate-400 block">{noteOf(m.id)}</span>
                  </div>
                  <div className="relative flex items-center">
                    <input
                      id={m.id}
                      type="number"
                      min={LIMIT_RANGES[m.id].min}
                      max={LIMIT_RANGES[m.id].max}
                      value={v[m.id]}
                      onChange={(e) => setV({ ...v, [m.id]: e.target.value })}
                      className="w-28 h-11 text-sm font-bold text-slate-900 bg-white border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500 text-center shadow-2xs pl-3 pr-10"
                    />
                    <span className="absolute right-3 text-xs font-semibold text-slate-400 pointer-events-none">{m.unit}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {msg && (
          <div role={msg.kind === 'error' ? 'alert' : 'status'} className={`rounded-lg border px-4 py-2.5 text-xs font-medium ${tone[msg.kind]}`}>
            {msg.text}
          </div>
        )}

        <div className="flex flex-col-reverse sm:flex-row sm:justify-end items-stretch sm:items-center gap-3">
          <button
            type="button"
            onClick={handleReset}
            className="w-full sm:w-auto px-5 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
          >
            Reset ke Pengaturan Awal
          </button>
          <button
            type="submit"
            className="w-full sm:w-auto px-6 py-2.5 text-sm font-semibold text-white bg-[#1866EF] rounded-lg hover:bg-blue-700 transition-colors shadow-sm cursor-pointer"
          >
            Simpan Konfigurasi
          </button>
        </div>
      </form>
    </div>
  )
}
