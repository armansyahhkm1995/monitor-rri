import React from 'react'
import { WifiOff } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { formatClock } from '../../lib/utils'

export const SystemBanner: React.FC = () => {
  const { serverUp, lastServerUpdate } = useApp()
  if (serverUp) return null
  return (
    <div role="alert" className="flex items-center gap-2.5 px-4 sm:px-6 py-2.5 bg-rose-600 text-white text-xs font-medium">
      <WifiOff className="w-4 h-4 shrink-0" />
      <span>
        Koneksi ke server Monitor terputus. Data yang tampil sudah usang (pembaruan terakhir {formatClock(lastServerUpdate)} WIB).
      </span>
    </div>
  )
}
