// Bentuk data sesi halaman Notifikasi WhatsApp (nomor pengirim dan riwayat pengiriman) beserta pembacanya.
import { parseJson } from './penyimpanan'
import type { PesanKind } from './notifikasi'

export interface Sender {
  connected: boolean
  number: string
}
export interface LogEntry {
  id: number
  ms: number
  to: string
  kind: PesanKind
  ok: boolean
}

export const MAX_LOG_ENTRIES = 20
export const VISIBLE_LOG_ENTRIES = 8
/** Nomor contoh untuk prototipe; bukan nomor sungguhan */
export const DEMO_SENDER: Sender = { connected: true, number: '+62 812-0000-0001' }
export const MIN_SENDER_DIGITS = 10

export function parseSender(raw: string | null): Sender | null {
  const o = parseJson<Partial<Sender>>(raw)
  return o && typeof o.connected === 'boolean' && typeof o.number === 'string' ? { connected: o.connected, number: o.number } : null
}

export function parseLog(raw: string | null): LogEntry[] | null {
  const list = parseJson<LogEntry[]>(raw)
  return Array.isArray(list) ? list.filter((e) => typeof e?.ms === 'number' && typeof e?.to === 'string').slice(0, MAX_LOG_ENTRIES) : null
}

export const withLogEntry = (log: LogEntry[], entry: LogEntry): LogEntry[] => [entry, ...log].slice(0, MAX_LOG_ENTRIES)

/** null bila nomor pengirim layak; selain itu pesan galat. */
export function checkSenderNumber(raw: string): string | null {
  return raw.replace(/\D/g, '').length < MIN_SENDER_DIGITS ? 'Masukkan nomor WhatsApp pengirim, misalnya 081200000001.' : null
}
