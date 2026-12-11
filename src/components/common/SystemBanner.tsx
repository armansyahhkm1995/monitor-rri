import React from 'react'
import { WifiOff } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { formatClock } from '../../lib/utils'

export const SystemBanner: React.FC = () => {
  const { appUp, lastUpdateMs } = useApp()
  if (appUp) return null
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
