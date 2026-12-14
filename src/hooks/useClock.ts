import { useEffect, useState } from 'react'
import { CLOCK_TICK_MS } from '../lib/konfigurasi'

/** Waktu sekarang yang berdetak tiap detik, supaya umur data dan status koneksi ikut diperbarui. */
export function useClock(): number {
  const [nowMs, setNowMs] = useState(() => Date.now())
  useEffect(() => {
    const id = setInterval(() => setNowMs(Date.now()), CLOCK_TICK_MS)
    return () => clearInterval(id)
  }, [])
  return nowMs
}
