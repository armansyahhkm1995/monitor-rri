import React, { useEffect } from 'react'
import { LayoutDashboard, MonitorPlay, Activity, SlidersHorizontal, ChevronRight, X } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import type { AppPage } from '../../types'
import rriLogo from '../../assets/rri-logo.svg'

type NavItem = { id: AppPage; label: string; icon: React.ComponentType<{ className?: string }> }

const MONITORING: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'wall', label: 'Mode Wall', icon: MonitorPlay },
  { id: 'kesehatan', label: 'Kesehatan Perangkat', icon: Activity },
]

const ADMIN: NavItem[] = [{ id: 'pengaturan', label: 'Pengaturan', icon: SlidersHorizontal }]

export const Sidebar: React.FC = () => {
  const { currentPage, setCurrentPage, isMobileNavOpen, setIsMobileNavOpen, alarms } = useApp()
  const needAttention = alarms.length

  useEffect(() => {
    document.body.style.overflow = isMobileNavOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [isMobileNavOpen])

  const go = (id: AppPage) => {
    setCurrentPage(id)
    setIsMobileNavOpen(false)
  }

  const renderGroup = (title: string, items: NavItem[]) => (
    <div className="space-y-1 pt-1">
      <div className="px-3 py-1 text-[11px] font-bold text-slate-400 tracking-wider">{title}</div>
      <nav className="space-y-0.5">
        {items.map((item) => {
          const Icon = item.icon
          const isActive = currentPage === item.id || (item.id === 'dashboard' && currentPage === 'studio_detail')
          return (
            <button
              key={item.id}
              onClick={() => go(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`w-full flex items-center justify-between px-2.5 py-2.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                isActive
                  ? 'bg-[#0375E5] text-white shadow-sm font-semibold'
                  : 'text-slate-700 hover:bg-blue-50/60 hover:text-slate-900 active:bg-blue-100/50'
              }`}
            >
              <div className="flex items-center gap-2.5 truncate">
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-slate-500'}`} />
                <span className="truncate">{item.label}</span>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                {item.id === 'kesehatan' && needAttention > 0 && (
                  <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-[#EF4444] text-white">{needAttention}</span>
                )}
                <ChevronRight className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-white/80' : 'text-slate-400'}`} />
              </div>
            </button>
          )
        })}
      </nav>
    </div>
  )

  const content = (isMobile: boolean) => (
    <>
      <div className="p-3 space-y-4">
        <div className="px-2 pt-2 pb-1 flex items-start justify-between">
          <div className="flex flex-col gap-1.5">
            <img src={rriLogo} alt="Radio Republik Indonesia" className="h-8 w-auto object-contain object-left" />
            <span className="text-[11px] font-medium text-slate-500">Monitoring Studio</span>
          </div>
          {isMobile && (
            <button
              onClick={() => setIsMobileNavOpen(false)}
              className="p-1.5 -mr-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
              aria-label="Tutup Menu"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
        {renderGroup('MONITORING', MONITORING)}
        {renderGroup('ADMIN', ADMIN)}
      </div>

      <div className="p-4 border-t border-slate-100 mt-auto text-[11px] leading-snug text-slate-400">
        Sumber data: Lawo Power Core dan VisTool. Level audio adalah perkiraan dari pembacaan layar.
      </div>
    </>
  )

  return (
    <>
      <aside className="hidden lg:flex w-[267px] shrink-0 border-r border-[#DBEAFE] bg-white flex-col justify-between select-none h-screen overflow-y-auto">
        {content(false)}
      </aside>
      {isMobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs" onClick={() => setIsMobileNavOpen(false)} aria-hidden="true" />
          <div className="relative w-[280px] max-w-[85vw] bg-white h-full shadow-2xl flex flex-col justify-between select-none overflow-y-auto z-10">
            {content(true)}
          </div>
        </div>
      )}
    </>
  )
}
