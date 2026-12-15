import React, { useEffect } from 'react'
import { Activity, Bell, BookOpen, ChevronRight, History, LogOut, Radio, Radar, Users2, X } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { useAuth } from '../../context/AuthContext'
import { navGroups, PAGE_LABEL } from '../../lib/menu'
import type { AppPage } from '../../types'
import rriLogo from '../../assets/rri-logo.svg'

const ICON: Record<AppPage, React.ComponentType<{ className?: string }>> = {
  studio: Radio,
  transmisi: Radar,
  kesehatan: Activity,
  riwayat: History,
  pengguna: Users2,
  notifikasi: Bell,
  katalog: BookOpen,
}

export const Sidebar: React.FC = () => {
  const { currentPage, setCurrentPage, isMobileNavOpen, setIsMobileNavOpen, alarms, pantauan } = useApp()
  const { account, logout, can } = useAuth()
  const alarmCount = (can('kesehatan.ringkasan') ? alarms.length : 0) + (can('transmisi.alarm_pc') ? (pantauan?.alarms.filter((a) => a.ok === false).length ?? 0) : 0)
  const groups = account ? navGroups(account) : []

  // Kunci gulir halaman saat laci ponsel terbuka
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

  const content = (isMobile: boolean) => (
    <>
      <div className="p-3 space-y-4">
        <div className="px-2 pt-2 pb-1 flex items-start justify-between">
          <div className="flex flex-col gap-1.5">
            <img src={rriLogo} alt="Radio Republik Indonesia" className="h-8 w-auto object-contain object-left" />
            <span className="text-[11px] font-medium text-slate-500">Monitoring Studio</span>
          </div>
          {isMobile && (
            <button onClick={() => setIsMobileNavOpen(false)} className="p-1.5 -mr-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer" aria-label="Tutup Menu">
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {groups.map((g) => (
          <div key={g.title} className="space-y-1 pt-1">
            <div className="px-3 py-1 text-[11px] font-bold text-slate-400 tracking-wider">{g.title}</div>
            <nav aria-label={g.title === 'ADMIN' ? 'Menu admin' : 'Menu monitoring'} className="space-y-0.5">
              {g.pages.map((id) => {
                const Icon = ICON[id]
                const active = currentPage === id
                return (
                  <button
                    key={id}
                    onClick={() => go(id)}
                    aria-current={active ? 'page' : undefined}
                    className={`w-full flex items-center justify-between px-2.5 py-2.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                      active ? 'bg-[#0375E5] text-white shadow-sm font-semibold' : 'text-slate-700 hover:bg-blue-50/60 hover:text-slate-900 active:bg-blue-100/50'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 truncate">
                      <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-white' : 'text-slate-500'}`} />
                      <span className="truncate">{PAGE_LABEL[id]}</span>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {id === 'kesehatan' && alarmCount > 0 && <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-[#EF4444] text-white">{alarmCount}</span>}
                      <ChevronRight className={`w-3.5 h-3.5 shrink-0 ${active ? 'text-white/80' : 'text-slate-400'}`} />
                    </div>
                  </button>
                )
              })}
            </nav>
          </div>
        ))}
      </div>

      <div className="p-3 border-t border-slate-100 mt-auto">
        <button
          onClick={() => {
            logout()
            setIsMobileNavOpen(false)
          }}
          className="w-full flex items-center justify-between px-2.5 py-2.5 rounded-lg text-xs font-medium text-[#EF4444] hover:bg-rose-50 active:bg-rose-100 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-2.5">
            <LogOut className="w-4 h-4 text-[#EF4444]" />
            <span className="font-semibold">Keluar</span>
          </div>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </>
  )

  return (
    <>
      <aside className="hidden lg:flex w-[267px] shrink-0 border-r border-[#DBEAFE] bg-white flex-col justify-between select-none h-screen overflow-y-auto">{content(false)}</aside>
      {isMobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs" onClick={() => setIsMobileNavOpen(false)} aria-hidden="true" />
          <div className="relative w-[280px] max-w-[85vw] bg-white h-full shadow-2xl flex flex-col justify-between select-none overflow-y-auto z-10">{content(true)}</div>
        </div>
      )}
    </>
  )
}
