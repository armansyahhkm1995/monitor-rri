import React from 'react'
import { Menu } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import type { AppPage } from '../../types'
import { SourceStrip } from '../common/SourceStrip'
import { formatClock } from '../../lib/utils'

export const PAGE_NAMES: Record<AppPage, string> = {
  dashboard: 'Dashboard',
  studio_detail: 'Detail Studio',
  wall: 'Mode Wall',
  peringatan: 'Peringatan',
  riwayat: 'Riwayat',
  kesehatan: 'Kesehatan Sistem',
  pengguna: 'Pengguna & Role',
  studio_setting: 'Studio',
  ambang: 'Ambang Peringatan',
  koneksi: 'Koneksi & Audit Log',
  simulasi: 'Simulasi Kondisi',
}

export const Header: React.FC = () => {
  const { currentPage, setIsMobileNavOpen, currentUser, lastServerUpdate, serverUp } = useApp()
  return (
    <header className="h-16 px-4 sm:px-6 bg-white border-b border-slate-200 flex items-center justify-between shrink-0 select-none gap-3">
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        <button
          onClick={() => setIsMobileNavOpen(true)}
          className="lg:hidden p-2 -ml-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
          aria-label="Buka Menu Navigasi"
        >
          <Menu className="w-5 h-5 text-slate-700" />
        </button>
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 sm:gap-2 text-xs truncate">
          <span className="hidden sm:inline text-slate-500 font-normal">Monitoring Studio</span>
          <span className="hidden sm:inline text-slate-300 font-light">/</span>
          <span className="font-semibold sm:font-medium text-[#1866EF] truncate">{PAGE_NAMES[currentPage]}</span>
        </nav>
      </div>

      <div className="flex items-center gap-3 sm:gap-5 shrink-0">
        <div className="hidden md:block">
          <SourceStrip />
        </div>
        <div className="hidden sm:flex flex-col text-right leading-tight">
          <span className="text-[10px] text-slate-400 uppercase tracking-wide">{serverUp ? 'Diperbarui' : 'Pembaruan terakhir'}</span>
          <span className={`text-xs font-semibold tabular-nums ${serverUp ? 'text-slate-700' : 'text-rose-600'}`}>
            {formatClock(lastServerUpdate)} WIB
          </span>
        </div>
        <div className="flex flex-col text-left leading-tight">
          <span className="text-xs font-semibold text-slate-900 truncate max-w-[110px] sm:max-w-none">{currentUser.name}</span>
          <span className="text-[11px] text-slate-400 font-normal">Admin</span>
        </div>
      </div>
    </header>
  )
}
