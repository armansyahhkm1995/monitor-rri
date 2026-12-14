import { useCallback, useEffect, useRef, useState } from 'react'
import { newAlarms, type HealthAlarm } from '../lib/lawo'
import { addToasts, visibleToasts, type Toast } from '../lib/toast'

/**
 * Toast untuk alarm yang baru muncul; alarm yang masih berlangsung tidak diulang.
 * Effect diperlukan karena alarm diturunkan dari tiga sumber yang di-poll terpisah, jadi tidak ada
 * satu event handler yang melihat semuanya. Kedaluwarsa toast dihitung dari `nowMs` (tanpa timer).
 */
export function useAlarmToasts(alarms: HealthAlarm[], nowMs: number) {
  const [toasts, setToasts] = useState<Toast[]>([])
  const activeKeys = useRef<ReadonlySet<string>>(new Set())
  const nextId = useRef(1)

  useEffect(() => {
    const fresh = newAlarms(activeKeys.current, alarms)
    activeKeys.current = new Set(alarms.map((a) => a.key))
    if (fresh.length === 0) return
    const firstId = nextId.current
    nextId.current += fresh.length
    const createdMs = Date.now()
    setToasts((current) => addToasts(current, fresh, createdMs, firstId))
  }, [alarms])

  const dismissToast = useCallback((id: number) => setToasts((current) => current.filter((t) => t.id !== id)), [])
  return { toasts: visibleToasts(toasts, nowMs), dismissToast }
}
