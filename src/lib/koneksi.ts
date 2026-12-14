// Membedakan "menyambung ulang" (gangguan singkat) dari "data usang" (sudah terlalu lama tanpa kabar).
export const STALE_AFTER_MS = 10_000
export type Connection = 'tersambung' | 'menyambung' | 'usang'

export function connectionState(o: { failing: boolean; lastOkMs: number | null; startedMs: number; nowMs: number }): Connection {
  if (!o.failing) return 'tersambung'
  const age = o.nowMs - (o.lastOkMs ?? o.startedMs)
  return age >= STALE_AFTER_MS ? 'usang' : 'menyambung'
}
