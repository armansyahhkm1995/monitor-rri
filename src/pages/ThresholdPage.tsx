import React, { useState } from 'react'
import { Button } from '../components/ui/button'
import { Card } from '../components/ui/card'
import { useApp } from '../context/AppContext'
import { useToast } from '../context/ToastContext'
import { DEFAULT_THRESHOLDS } from '../data/mockData'

const field = 'w-28 px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500 tabular-nums'

export const ThresholdPage: React.FC = () => {
  const { thresholds, setThresholds } = useApp()
  const { showSuccess } = useToast()
  const [v, setV] = useState({
    silenceDb: String(thresholds.silenceDb),
    silenceSeconds: String(thresholds.silenceSeconds),
    staleSeconds: String(thresholds.staleSeconds),
  })
  const [err, setErr] = useState('')

  const save = (e: React.FormEvent) => {
    e.preventDefault()
    const db = Number(v.silenceDb)
    const sec = Number(v.silenceSeconds)
    const stale = Number(v.staleSeconds)
    if ([db, sec, stale].some((n) => Number.isNaN(n))) return setErr('Semua nilai harus berupa angka.')
    if (db > 0 || db < -90) return setErr('Batas hening harus antara -90 dan 0 dB.')
    if (sec < 1 || sec > 600) return setErr('Durasi hening harus antara 1 dan 600 detik.')
    if (stale < 1 || stale > 600) return setErr('Batas data usang harus antara 1 dan 600 detik.')
    setThresholds({ silenceDb: db, silenceSeconds: sec, staleSeconds: stale })
    setErr('')
    showSuccess('Ambang disimpan', 'Perubahan berlaku langsung pada semua studio.')
  }

  const reset = () => {
    setV({
      silenceDb: String(DEFAULT_THRESHOLDS.silenceDb),
      silenceSeconds: String(DEFAULT_THRESHOLDS.silenceSeconds),
      staleSeconds: String(DEFAULT_THRESHOLDS.staleSeconds),
    })
    setErr('')
  }

  const rows: [keyof typeof v, string, string, string][] = [
    ['silenceDb', 'Batas hening', 'dB', 'Level di bawah nilai ini dianggap hening.'],
    ['silenceSeconds', 'Durasi hening', 'detik', 'Hening selama ini saat channel aktif memicu “Perlu perhatian”.'],
    ['staleSeconds', 'Batas data usang', 'detik', 'Tanpa pembaruan selama ini, data ditandai usang.'],
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-[#1866EF] tracking-tight">Ambang Peringatan</h1>
        <p className="text-sm text-slate-500 mt-1">Nilai awal hanyalah dugaan dan perlu divalidasi bersama operator RRI.</p>
      </div>
      <Card className="p-5 max-w-2xl">
        <form onSubmit={save} className="space-y-5">
          {rows.map(([k, label, unit, hint]) => (
            <div key={k} className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div>
                <label htmlFor={k} className="text-sm font-semibold text-slate-900">{label}</label>
                <p className="text-xs text-slate-500">{hint}</p>
              </div>
              <div className="flex items-center gap-2">
                <input id={k} inputMode="numeric" value={v[k]} onChange={(e) => { setV({ ...v, [k]: e.target.value }); setErr('') }} className={field} />
                <span className="text-xs text-slate-500 w-10">{unit}</span>
              </div>
            </div>
          ))}
          {err && <p role="alert" className="text-xs text-red-600">{err}</p>}
          <div className="flex gap-2 pt-1">
            <Button type="submit">Simpan</Button>
            <Button type="button" variant="outline" onClick={reset}>Kembalikan ke awal</Button>
          </div>
        </form>
      </Card>
    </div>
  )
}
