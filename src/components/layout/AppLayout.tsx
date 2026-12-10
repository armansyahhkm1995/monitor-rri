import React from 'react'
import { useApp } from '../../context/AppContext'
import { Sidebar } from './Sidebar'
import { Header, PAGE_NAMES } from './Header'
import { LoginPage } from '../../pages/LoginPage'
import { SystemBanner } from '../common/SystemBanner'
import { PlaceholderPage } from '../common/PlaceholderPage'
import { DashboardPage } from '../../pages/DashboardPage'
import { StudioDetailPage } from '../../pages/StudioDetailPage'
import { WallPage } from '../../pages/WallPage'
import { AlertsPage } from '../../pages/AlertsPage'
import { HistoryPage } from '../../pages/HistoryPage'
import { HealthPage } from '../../pages/HealthPage'
import { UsersPage } from '../../pages/UsersPage'
import { StudioSettingsPage } from '../../pages/StudioSettingsPage'
import { ThresholdPage } from '../../pages/ThresholdPage'
import { ConnectionPage } from '../../pages/ConnectionPage'
import { SimulationPage } from '../../pages/SimulationPage'

export const AppLayout: React.FC = () => {
  const { currentPage, isAuthenticated } = useApp()

  if (!isAuthenticated) return <LoginPage />
  if (currentPage === 'wall') return <WallPage />

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <DashboardPage />
      case 'studio_detail':
        return <StudioDetailPage />
      case 'peringatan':
        return <AlertsPage />
      case 'riwayat':
        return <HistoryPage />
      case 'kesehatan':
        return <HealthPage />
      case 'pengguna':
        return <UsersPage />
      case 'studio_setting':
        return <StudioSettingsPage />
      case 'ambang':
        return <ThresholdPage />
      case 'koneksi':
        return <ConnectionPage />
      case 'simulasi':
        return <SimulationPage />
      default:
        return <PlaceholderPage title={PAGE_NAMES[currentPage]} />
    }
  }

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-50 text-slate-900 font-sans antialiased">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden min-w-0">
        <Header />
        <SystemBanner />
        {currentPage === 'pengguna' || currentPage === 'ambang' ? (
          <main className="flex-1 overflow-y-auto">{renderPage()}</main>
        ) : (
          <main className="flex-1 overflow-y-auto p-3.5 sm:p-6 lg:p-8">
            <div className="max-w-6xl mx-auto w-full">{renderPage()}</div>
          </main>
        )}
      </div>
    </div>
  )
}
