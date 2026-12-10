import React, { useState } from 'react'
import { Sliders } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { useToast } from '../context/ToastContext'
import { parseThresholds } from '../lib/validate'
import { DEFAULT_THRESHOLDS } from '../data/mockData'

type Key = 'silenceDb' | 'silenceSeconds' | 'staleSeconds'

const METRICS: { id: Key; name: string; description: string; unit: string; min: number; max: number; note: string }[] = [
  {
    id: 'silenceDb',
    name: '1. Batas Level Hening',
    description:
      'Tentukan batas level audio (dalam dB) di bawah mana suara studio dianggap hening. Makin mendekati -90 dB berarti makin sensitif terhadap suara yang sangat pelan.',
    unit: 'dB',
    min: -90,
    max: 0,
    note: `Standar: ${DEFAULT_THRESHOLDS.silenceDb} dB`,
  },
  {
    id: 'silenceSeconds',
    name: '2. Durasi Hening Sebelum Peringatan',
    description:
      'Tentukan lamanya hening berturut-turut saat ada channel aktif sebelum studio berstatus Perlu perhatian dan sistem memicu peringatan bagi operator.',
    unit: 'dtk',
    min: 1,
    max: 600,
    note: `Standar: ${DEFAULT_THRESHOLDS.silenceSeconds} detik`,
  },
  {
    id: 'staleSeconds',
    name: '3. Batas Data Usang',
    description:
      'Tentukan lamanya tanpa pembaruan data dari server sebelum data studio ditandai usang dan tidak lagi dianggap kondisi terkini.',
    unit: 'dtk',
    min: 1,
    max: 600,
    note: `Standar: ${DEFAULT_THRESHOLDS.staleSeconds} detik`,
  },
]

export const ThresholdPage: React.FC = () => {
  const { thresholds, setThresholds } = useApp()
  const { showSuccess, showInfo, showError } = useToast()
  const [v, setV] = useState<Record<Key, string>>({
    silenceDb: String(thresholds.silenceDb),
    silenceSeconds: String(thresholds.silenceSeconds),
    staleSeconds: String(thresholds.staleSeconds),
  })

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault()
    const r = parseThresholds(v)
    if (!r.ok) return showError('Konfigurasi tidak valid', r.error)
    setThresholds(r.value)
    showSuccess('Konfigurasi disimpan', 'Perubahan berlaku langsung pada semua studio.')
  }

  const handleReset = () => {
    setV({
      silenceDb: String(DEFAULT_THRESHOLDS.silenceDb),
      silenceSeconds: String(DEFAULT_THRESHOLDS.silenceSeconds),
      staleSeconds: String(DEFAULT_THRESHOLDS.staleSeconds),
    })
    showInfo('Konfigurasi dikembalikan', 'Isian dikembalikan ke pengaturan awal (belum disimpan).')
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-[1400px] mx-auto space-y-5">
      <div>
        <h1 className="text-xl font-bold text-blue-700 tracking-tight">Konfigurasi Ambang Peringatan</h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-3xl leading-relaxed">
          Kelola parameter ambang batas (threshold) deteksi hening dan data usang pada studio. Nilai awal adalah dugaan dan perlu divalidasi bersama operator RRI.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-5">
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-5 sm:p-7 space-y-6">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Sliders className="w-5 h-5 text-blue-600" />
              <h2 className="text-sm sm:text-base font-bold text-slate-900">Parameter Ambang Batas (Threshold) Peringatan Studio</h2>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed max-w-3xl">
              Tentukan batas level dan durasi yang dipakai sistem untuk menilai kondisi studio. Jika kondisi studio melewati ambang batas yang ditetapkan, sistem akan otomatis memicu peringatan bagi operator.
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
                    <span className="text-xs font-medium text-slate-400 block">{m.note}</span>
                  </div>
                  <div className="relative flex items-center">
                    <input
                      id={m.id}
                      type="number"
                      min={m.min}
                      max={m.max}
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
