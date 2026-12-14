import React from 'react'
import { LogOut } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { useAuth } from '../../context/AuthContext'
import { formatClock } from '../../lib/utils'
import type { AppPage } from '../../types'
import rriLogo from '../../assets/rri-logo.svg'

const TABS: { id: AppPage; label: string; short: string }[] = [
  // Urutan tetap; hanya tab yang boleh dilihat yang ditampilkan
  { id: 'studio', label: 'Studio', short: 'Studio' },
  { id: 'transmisi', label: 'Jalur Transmisi', short: 'Jalur' },
  { id: 'kesehatan', label: 'Kesehatan Perangkat', short: 'Kesehatan' },
  { id: 'riwayat', label: 'Riwayat', short: 'Riwayat' },
  { id: 'pengguna', label: 'Pengguna', short: 'Pengguna' },
  { id: 'notifikasi', label: 'Notifikasi', short: 'Notifikasi' },
]

export const Header: React.FC = () => {
  const { currentPage, setCurrentPage, lastUpdateMs, nowMs, connection, alarms, pantauan } = useApp()
  const { logout, pages, can } = useAuth()
  const alarmCount = (can('kesehatan.ringkasan') ? alarms.length : 0) + (can('transmisi.alarm_pc') ? (pantauan?.alarms.filter((a) => a.ok === false).length ?? 0) : 0)
  const ageSec = lastUpdateMs ? Math.max(0, Math.round((nowMs - lastUpdateMs) / 1000)) : null
  return (
    <header className="bg-white border-b border-slate-200 select-none shrink-0">
      <div className="px-4 sm:px-6 py-2 flex items-center justify-between gap-3">
        <div className="flex flex-col gap-0.5 min-w-0">
          <img src={rriLogo} alt="Radio Republik Indonesia" className="h-8 w-auto object-contain self-start" />
          <span className="text-[11px] font-medium text-slate-500 leading-none whitespace-nowrap">Monitoring Studio</span>
        </div>
        <div className="flex items-center gap-3 sm:gap-4 shrink-0">
          <div className="text-right leading-tight">
            <span className={`text-base sm:text-lg font-semibold tabular-nums ${connection === 'usang' ? 'text-rose-600' : connection === 'menyambung' ? 'text-amber-600' : 'text-slate-700'}`}>
              {lastUpdateMs ? `${formatClock(lastUpdateMs)} WIB` : '–'}
              {ageSec !== null && ageSec >= 3 && <span className="text-xs font-normal text-slate-400"> · {ageSec} dtk lalu</span>}
            </span>
          </div>
          <button
            type="button"
            onClick={logout}
            aria-label="Keluar"
            title="Keluar"
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition-colors cursor-pointer"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </div>
      <nav aria-label="Menu utama" className="px-2 sm:px-5 flex gap-1 overflow-x-auto sm:justify-center">
        {TABS.filter((t) => pages.includes(t.id)).map((t) => {
          const active = currentPage === t.id
          return (
            <button
              key={t.id}
              onClick={() => setCurrentPage(t.id)}
              aria-current={active ? 'page' : undefined}
              className={`relative px-3 sm:px-3.5 py-3 text-sm whitespace-nowrap cursor-pointer border-b-2 -mb-px transition-colors ${
                active ? 'border-[#1866EF] text-[#1866EF] font-semibold' : 'border-transparent text-slate-600 hover:text-slate-900 font-medium'
              }`}
            >
              <span className="sm:hidden">{t.short}</span>
              <span className="hidden sm:inline">{t.label}</span>
              {t.id === 'kesehatan' && alarmCount > 0 && (
                <span className="ml-1.5 rounded-full bg-[#EF4444] px-1.5 py-0.5 text-[10px] font-bold text-white align-middle">{alarmCount}</span>
              )}
            </button>
          )
        })}
      </nav>
    </header>
  )
}
