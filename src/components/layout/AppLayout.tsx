import React from 'react'
import { useApp } from '../../context/AppContext'
import { Header } from './Header'
import { SystemBanner } from '../common/SystemBanner'
import { Toaster } from '../common/Toaster'
import { StudioPage } from '../../pages/StudioPage'
import { TransmisiPage } from '../../pages/TransmisiPage'
import { HealthPage } from '../../pages/HealthPage'
import { RiwayatPage } from '../../pages/RiwayatPage'
import { LoginPage } from '../../pages/LoginPage'

export const AppLayout: React.FC = () => {
  const { currentPage, wall, isAuthenticated } = useApp()
  if (!isAuthenticated) return <LoginPage />
  const page = wall ? 'studio' : currentPage

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-slate-50 text-slate-900 font-sans antialiased">
      {!wall && <Header />}
      <SystemBanner />
      <Toaster />
      <main className="flex-1 overflow-y-auto p-3.5 sm:p-6 lg:p-8">
        <div className={`mx-auto w-full ${wall ? '' : 'max-w-[1600px]'}`}>
          {page === 'studio' && <StudioPage />}
          {page === 'transmisi' && <TransmisiPage />}
          {page === 'kesehatan' && <HealthPage />}
          {page === 'riwayat' && <RiwayatPage />}
        </div>
      </main>
    </div>
  )
}
