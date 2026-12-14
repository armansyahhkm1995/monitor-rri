import React from 'react'
import { Menu } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { useAuth } from '../../context/AuthContext'
import { formatClock } from '../../lib/utils'
import { PAGE_LABEL } from '../../lib/menu'
import { resolvePage } from '../../lib/izin'

export const Header: React.FC = () => {
  const { currentPage, setIsMobileNavOpen, lastUpdateMs, nowMs, connection } = useApp()
  const { account, userName, isAdmin } = useAuth()
  const shown = account ? resolvePage(account, currentPage) : null
  const ageSec = lastUpdateMs ? Math.max(0, Math.round((nowMs - lastUpdateMs) / 1000)) : null
  return (
    <header className="h-16 px-4 sm:px-6 bg-white border-b border-slate-200 flex items-center justify-between gap-3 shrink-0 select-none">
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        <button onClick={() => setIsMobileNavOpen(true)} className="lg:hidden p-2 -ml-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer" aria-label="Buka Menu Navigasi" title="Buka Navigasi">
          <Menu className="w-5 h-5 text-slate-700" />
        </button>
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 sm:gap-2 text-xs truncate">
          <span className="hidden sm:inline text-slate-500 font-normal">Monitoring Studio</span>
          <span className="hidden sm:inline text-slate-300 font-light">/</span>
          <span className="font-semibold sm:font-medium text-[#1866EF] truncate">{shown ? PAGE_LABEL[shown] : 'Beranda'}</span>
        </nav>
      </div>
      <div className="flex items-center gap-3 sm:gap-5 shrink-0">
        <div className="text-right leading-tight">
          <span className={`text-sm sm:text-base font-semibold tabular-nums ${connection === 'usang' ? 'text-rose-600' : connection === 'menyambung' ? 'text-amber-600' : 'text-slate-700'}`}>
            {lastUpdateMs ? `${formatClock(lastUpdateMs)} WIB` : '–'}
            {ageSec !== null && ageSec >= 3 && <span className="hidden sm:inline text-xs font-normal text-slate-400"> · {ageSec} dtk lalu</span>}
          </span>
        </div>
        <div className="flex flex-col text-left leading-tight">
          <span className="text-xs font-semibold text-slate-900 truncate max-w-[110px] sm:max-w-none">{userName}</span>
          <span className="text-[11px] text-slate-400 font-normal">{isAdmin ? 'Admin' : 'Pengguna'}</span>
        </div>
      </div>
    </header>
  )
}
