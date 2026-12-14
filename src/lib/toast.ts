export const TOAST_AUTO_DISMISS_MS = 12_000

export interface Toast {
  id: number
  level: 'kritis' | 'peringatan'
  text: string
  /** null = tetap tampil sampai ditutup pengguna */
  expiresAtMs: number | null
}

export interface NewToast {
  level: Toast['level']
  text: string
}

/** Menambah toast baru dengan id berurutan dari `nextId`, sambil membuang yang sudah kedaluwarsa. */
export function addToasts(current: Toast[], fresh: NewToast[], nowMs: number, nextId: number): Toast[] {
  const added = fresh.map((t, i) => ({
    id: nextId + i,
    level: t.level,
    text: t.text,
    expiresAtMs: t.level === 'peringatan' ? nowMs + TOAST_AUTO_DISMISS_MS : null,
  }))
  return [...visibleToasts(current, nowMs), ...added]
}

/** Toast yang masih berlaku pada `nowMs`; kedaluwarsa dihitung dari waktu, tanpa timer. */
export const visibleToasts = (toasts: Toast[], nowMs: number): Toast[] => toasts.filter((t) => t.expiresAtMs === null || t.expiresAtMs > nowMs)
