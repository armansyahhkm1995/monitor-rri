// Notifikasi singkat (toast) hasil tindakan pengguna: berhasil, peringatan, gagal, atau informasi.
// Berbeda dari lib/toast.ts yang khusus alarm perangkat.
export type NoticeLevel = 'success' | 'warning' | 'error' | 'info'

export interface Notice {
  id: number
  level: NoticeLevel
  title: string
  message: string
  durationMs: number
}

export type NoticeInput = Pick<Notice, 'level' | 'title' | 'message'>

/** Lama tampil sebelum menutup sendiri; galat paling lama agar sempat dibaca. */
export const NOTICE_DURATION_MS: Record<NoticeLevel, number> = {
  success: 4_500,
  info: 4_500,
  warning: 7_000,
  error: 10_000,
}

export const MAX_NOTICES = 4

/** Menambah notifikasi; yang paling lama dibuang bila melebihi `MAX_NOTICES`. */
export function addNotice(current: Notice[], input: NoticeInput, id: number): Notice[] {
  const next: Notice = { id, level: input.level, title: input.title, message: input.message, durationMs: NOTICE_DURATION_MS[input.level] }
  return [...current, next].slice(-MAX_NOTICES)
}

export const removeNotice = (current: Notice[], id: number): Notice[] => current.filter((n) => n.id !== id)
