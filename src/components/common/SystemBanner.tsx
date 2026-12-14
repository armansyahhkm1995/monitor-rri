import React from 'react'
import { LoaderCircle, WifiOff } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { formatClock } from '../../lib/utils'

export const SystemBanner: React.FC = () => {
  const { connection, lastUpdateMs } = useApp()
  if (connection === 'tersambung') return null
  if (connection === 'menyambung')
    return (
      <div role="status" className="flex items-center gap-2.5 px-4 sm:px-6 py-2.5 bg-amber-50 border-b border-amber-200 text-amber-900 text-xs font-medium">
        <LoaderCircle className="w-4 h-4 shrink-0 animate-spin" />
        <span>Menyambung ulang ke aplikasi PoCo Monitor. Angka yang tampil sementara adalah data terakhir.</span>
      </div>
    )
  return (
    <div role="alert" className="flex items-center gap-2.5 px-4 sm:px-6 py-2.5 bg-rose-600 text-white text-xs font-medium">
      <WifiOff className="w-4 h-4 shrink-0" />
      <span>
        Aplikasi PoCo Monitor tidak menjawab. Data yang tampil sudah usang
        {lastUpdateMs ? ` (pembaruan terakhir ${formatClock(lastUpdateMs)} WIB)` : ''}.
      </span>
    </div>
  )
}
