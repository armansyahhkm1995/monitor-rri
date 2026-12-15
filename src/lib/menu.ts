// Pengelompokan menu sidebar: MONITORING untuk halaman pantauan, ADMIN untuk pengelolaan (hanya admin).
import { allowedPages, type AccessHolder } from './izin'
import type { AppPage } from '../types'

export const PAGE_LABEL: Record<AppPage, string> = {
  studio: 'Studio',
  transmisi: 'Jalur Transmisi',
  kesehatan: 'Kesehatan Perangkat',
  riwayat: 'Riwayat',
  pengguna: 'Manajemen Pengguna',
  notifikasi: 'Notifikasi WhatsApp',
  katalog: 'Katalog Status UI',
}

export interface NavGroup {
  title: 'MONITORING' | 'ADMIN'
  pages: AppPage[]
}

const MONITORING: AppPage[] = ['studio', 'transmisi', 'kesehatan', 'riwayat']
const ADMIN: AppPage[] = ['pengguna', 'notifikasi', 'katalog']

export function navGroups(who: AccessHolder): NavGroup[] {
  const allowed = allowedPages(who)
  const groups: NavGroup[] = [
    { title: 'MONITORING', pages: MONITORING.filter((p) => allowed.includes(p)) },
    { title: 'ADMIN', pages: ADMIN.filter((p) => allowed.includes(p)) },
  ]
  return groups.filter((g) => g.pages.length > 0)
}
