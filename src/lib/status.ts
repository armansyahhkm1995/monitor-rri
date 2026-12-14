import type { RoomView } from './lawo'

/** Istilah status studio yang sama dipakai di halaman Studio, toast, dan Riwayat. */
export const STATUS_TEXT: Record<RoomView, { label: string; hint: string; durationLabel: string }> = {
  aktif: { label: 'Aktif', hint: 'Ada suara', durationLabel: 'Ada suara selama' },
  siaga: { label: 'Belum ada suara', hint: 'Terbaca normal, belum ada suara', durationLabel: 'Belum ada suara selama' },
  perlu_perhatian: { label: 'Terputus', hint: 'Tadinya bersuara, kini hening', durationLabel: 'Terputus selama' },
  tidak_terhubung: { label: 'Tidak terbaca', hint: 'Level audio tidak bisa dibaca', durationLabel: 'Tidak terbaca' },
}
