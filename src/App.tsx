import { ToastProvider } from './context/ToastContext'
import { AppProvider } from './context/AppContext'

export function App() {
  return (
    <ToastProvider>
      <AppProvider><div className="p-8 text-slate-700">Monitoring Studio — RRI</div></AppProvider>
    </ToastProvider>
  )
}

export default App
