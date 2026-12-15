import React from 'react'
import { useApp } from '../../context/AppContext'
import { Header } from './Header'
import { Sidebar } from './Sidebar'
import { SystemBanner } from '../common/SystemBanner'
import { ShieldOff } from 'lucide-react'
import { Toaster } from '../common/Toaster'
import { NoticeViewport } from '../common/NoticeViewport'
import { EmptyState } from '../common/EmptyState'
import { StudioPage } from '../../pages/StudioPage'
import { TransmisiPage } from '../../pages/TransmisiPage'
import { HealthPage } from '../../pages/HealthPage'
import { RiwayatPage } from '../../pages/RiwayatPage'
import { PenggunaPage } from '../../pages/PenggunaPage'
import { NotifikasiPage } from '../../pages/NotifikasiPage'
import { KatalogPage } from '../../pages/KatalogPage'
import { useConnectionNotice } from '../../hooks/useConnectionNotice'
import { useAuth } from '../../context/AuthContext'
import { resolvePage } from '../../lib/izin'

export const AppLayout: React.FC = () => {
  const { currentPage, wall, connection } = useApp()
  useConnectionNotice(connection)
  const { account } = useAuth()
  // Halaman yang tidak (atau tidak lagi) diizinkan diganti halaman pertama yang boleh
  const page = wall ? 'studio' : account ? resolvePage(account, currentPage) : null

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-50 text-slate-900 font-sans antialiased">
      {!wall && <Sidebar />}
      <div className="flex flex-1 flex-col overflow-hidden min-w-0">
      {!wall && <Header />}
      <SystemBanner />
      <Toaster />
      <NoticeViewport />
      <main className="flex-1 overflow-y-auto p-3.5 sm:p-6 lg:p-8">
        <div className={`mx-auto w-full ${wall ? '' : 'max-w-[1600px]'}`}>
          {page === 'studio' && <StudioPage />}
          {page === 'transmisi' && <TransmisiPage />}
          {page === 'kesehatan' && <HealthPage />}
          {page === 'riwayat' && <RiwayatPage />}
          {page === 'pengguna' && <PenggunaPage />}
          {page === 'notifikasi' && <NotifikasiPage />}
          {page === 'katalog' && <KatalogPage />}
          {page === null && <EmptyState icon={ShieldOff} title="Belum ada akses halaman" description="Akun ini belum punya izin ke halaman mana pun. Hubungi Admin." />}
        </div>
      </main>
      </div>
    </div>
  )
}
