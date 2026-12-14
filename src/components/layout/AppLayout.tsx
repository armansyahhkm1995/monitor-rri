import React from 'react'
import { useApp } from '../../context/AppContext'
import { Header } from './Header'
import { Sidebar } from './Sidebar'
import { SystemBanner } from '../common/SystemBanner'
import { Toaster } from '../common/Toaster'
import { StudioPage } from '../../pages/StudioPage'
import { TransmisiPage } from '../../pages/TransmisiPage'
import { HealthPage } from '../../pages/HealthPage'
import { RiwayatPage } from '../../pages/RiwayatPage'
import { PenggunaPage } from '../../pages/PenggunaPage'
import { NotifikasiPage } from '../../pages/NotifikasiPage'
import { useAuth } from '../../context/AuthContext'
import { resolvePage } from '../../lib/izin'

export const AppLayout: React.FC = () => {
  const { currentPage, wall } = useApp()
  const { account } = useAuth()
  // Tab yang tidak (atau tidak lagi) diizinkan diganti tab pertama yang boleh
  const page = wall ? 'studio' : account ? resolvePage(account, currentPage) : null

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-50 text-slate-900 font-sans antialiased">
      {!wall && <Sidebar />}
      <div className="flex flex-1 flex-col overflow-hidden min-w-0">
      {!wall && <Header />}
      <SystemBanner />
      <Toaster />
      <main className="flex-1 overflow-y-auto p-3.5 sm:p-6 lg:p-8">
        <div className={`mx-auto w-full ${wall ? '' : 'max-w-[1600px]'}`}>
          {page === 'studio' && <StudioPage />}
          {page === 'transmisi' && <TransmisiPage />}
          {page === 'kesehatan' && <HealthPage />}
          {page === 'riwayat' && <RiwayatPage />}
          {page === 'pengguna' && <PenggunaPage />}
          {page === 'notifikasi' && <NotifikasiPage />}
          {page === null && <p className="py-16 text-center text-sm text-slate-500">Akun ini belum punya akses ke tab mana pun. Hubungi admin.</p>}
        </div>
      </main>
      </div>
    </div>
  )
}
