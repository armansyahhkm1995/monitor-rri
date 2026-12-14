import { useEffect, useEffectEvent } from 'react'
import type { FetchJson } from '../lib/sumber'

/** Polling berantai: permintaan berikutnya baru dijadwalkan setelah yang sebelumnya selesai. Dibersihkan saat komponen dilepas. */
export function usePolling(fetchJson: FetchJson, path: string, intervalMs: number, onOk: (json: unknown) => void, onFail: () => void) {
  const handleOk = useEffectEvent(onOk)
  const handleFail = useEffectEvent(onFail)
  useEffect(() => {
    let isAlive = true
    let timer: ReturnType<typeof setTimeout> | undefined
    const tick = async () => {
      try {
        const json = await fetchJson(path)
        if (isAlive) handleOk(json)
      } catch {
        if (isAlive) handleFail()
      }
      if (isAlive) timer = setTimeout(tick, intervalMs)
    }
    void tick()
    return () => {
      isAlive = false
      if (timer) clearTimeout(timer)
    }
  }, [fetchJson, path, intervalMs])
}
