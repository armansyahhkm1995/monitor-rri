import React from 'react'
import { useApp, IS_DEMO } from '../../context/AppContext'
import { formatClock } from '../../lib/utils'
import type { AppPage } from '../../types'
import rriLogo from '../../assets/rri-logo.svg'

const TABS: { id: AppPage; label: string }[] = [
  { id: 'studio', label: 'Studio' },
  { id: 'kesehatan', label: 'Kesehatan Perangkat' },
]

export const Header: React.FC = () => {
  const { currentPage, setCurrentPage, lastUpdateMs, appUp, alarms } = useApp()
  return (
    <header className="bg-white border-b border-slate-200 select-none shrink-0">
      <div className="px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <img src={rriLogo} alt="Radio Republik Indonesia" className="h-8 w-auto object-contain" />
          <span className="hidden sm:inline text-xs font-medium text-slate-500">Monitoring Studio</span>
        </div>
        <div className="flex items-center gap-3 sm:gap-5 shrink-0">
          {IS_DEMO && (
            <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-500">Data contoh</span>
          )}
          <div className="flex flex-col text-right leading-tight">
            <span className="text-[10px] text-slate-400 uppercase tracking-wide">{appUp ? 'Diperbarui' : 'Pembaruan terakhir'}</span>
            <span className={`text-xs font-semibold tabular-nums ${appUp ? 'text-slate-700' : 'text-rose-600'}`}>
              {lastUpdateMs ? `${formatClock(lastUpdateMs)} WIB` : '–'}
            </span>
          </div>
        </div>
      </div>
      <nav aria-label="Menu utama" className="px-2 sm:px-5 flex justify-center gap-1 overflow-x-auto">
        {TABS.map((t) => {
          const active = currentPage === t.id
          return (
            <button
              key={t.id}
              onClick={() => setCurrentPage(t.id)}
              aria-current={active ? 'page' : undefined}
              className={`relative px-3.5 py-3 text-sm whitespace-nowrap cursor-pointer border-b-2 -mb-px transition-colors ${
                active ? 'border-[#1866EF] text-[#1866EF] font-semibold' : 'border-transparent text-slate-600 hover:text-slate-900 font-medium'
              }`}
            >
              {t.label}
              {t.id === 'kesehatan' && alarms.length > 0 && (
                <span className="ml-1.5 rounded-full bg-[#EF4444] px-1.5 py-0.5 text-[10px] font-bold text-white align-middle">{alarms.length}</span>
              )}
            </button>
          )
        })}
      </nav>
    </header>
  )
}
