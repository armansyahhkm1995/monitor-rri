import React from 'react'
import { useApp } from '../../context/AppContext'
import { Sidebar } from './Sidebar'
import { Header } from './Header'
import { SystemBanner } from '../common/SystemBanner'
import { Toaster } from '../common/Toaster'
import { DashboardPage } from '../../pages/DashboardPage'
import { StudioDetailPage } from '../../pages/StudioDetailPage'
import { WallPage } from '../../pages/WallPage'
import { HealthPage } from '../../pages/HealthPage'

export const AppLayout: React.FC = () => {
  const { currentPage } = useApp()

  if (currentPage === 'wall') return <WallPage />

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-50 text-slate-900 font-sans antialiased">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden min-w-0">
        <Header />
        <SystemBanner />
        <Toaster />
        <main className="flex-1 overflow-y-auto p-3.5 sm:p-6 lg:p-8">
          <div className="max-w-6xl mx-auto w-full">
            {currentPage === 'studio_detail' ? (
              <StudioDetailPage />
            ) : currentPage === 'kesehatan' ? (
              <HealthPage />
            ) : (
              <DashboardPage />
            )}
          </div>
        </main>
      </div>
    </div>
  )
}
