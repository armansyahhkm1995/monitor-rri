import { ToastProvider } from './context/ToastContext'

export function App() {
  return (
    <ToastProvider>
      <div className="p-8 text-slate-700">Monitoring Studio — RRI</div>
    </ToastProvider>
  )
}

export default App
