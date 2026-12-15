import { AuthProvider, useAuth } from './context/AuthContext'
import { NoticeProvider } from './context/NoticeContext'
import { ErrorBoundary } from './components/common/ErrorBoundary'
import { AppProvider } from './context/AppContext'
import { AppLayout } from './components/layout/AppLayout'
import { LoginPage } from './pages/LoginPage'

function Gate() {
  const { accountId } = useAuth()
  if (accountId === null) return <LoginPage />
  // `key` membuat semua data sesi dimulai dari nol setiap kali masuk dengan akun
  return (
    <AppProvider key={accountId}>
      <AppLayout />
    </AppProvider>
  )
}

export function App() {
  return (
    <ErrorBoundary>
      <NoticeProvider>
        <AuthProvider>
          <Gate />
        </AuthProvider>
      </NoticeProvider>
    </ErrorBoundary>
  )
}

export default App
