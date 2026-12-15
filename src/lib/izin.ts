// Izin tampilan per tab dan blok. Admin selalu memegang semua izin; user biasa sesuai centang dari admin.
import type { AppPage } from '../types'

type ContentPage = Exclude<AppPage, 'pengguna' | 'notifikasi' | 'katalog'>

export interface PermissionDef {
  id: string
  label: string
  hint: string
}
export interface PermissionGroup {
  page: ContentPage
  title: string
  items: PermissionDef[]
}

export const PERMISSION_GROUPS = [
  {
    page: 'studio',
    title: 'Studio',
    items: [
      { id: 'studio.lihat', label: 'Lihat tab Studio', hint: 'Akses tab' },
      { id: 'studio.ringkasan', label: 'Ringkasan status', hint: 'Banner "Siaran aman" dan empat hitungan status' },
      { id: 'studio.kartu', label: 'Kartu studio', hint: 'Meter L/R, status, dan durasi tiap studio' },
      { id: 'studio.loudness', label: 'Loudness', hint: 'Angka LUFS bus PGM 1 dan Aux 3' },
      { id: 'studio.dengar', label: 'Dengarkan siaran', hint: 'Tombol dengarkan siaran langsung pada kartu studio' },
    ],
  },
  {
    page: 'transmisi',
    title: 'Jalur Transmisi',
    items: [
      { id: 'transmisi.lihat', label: 'Lihat tab Jalur Transmisi', hint: 'Akses tab' },
      { id: 'transmisi.ppm', label: 'PPM TX', hint: 'Meter jalur ke pemancar, DAB+, dan satelit' },
      { id: 'transmisi.rute', label: 'Rute sumber ke tujuan', hint: 'Rute per router dengan pencarian' },
      { id: 'transmisi.alarm_pc', label: 'Alarm Power Core', hint: 'Kartu alarm Power Core' },
    ],
  },
  {
    page: 'kesehatan',
    title: 'Kesehatan Perangkat',
    items: [
      { id: 'kesehatan.lihat', label: 'Lihat tab Kesehatan Perangkat', hint: 'Akses tab' },
      { id: 'kesehatan.ringkasan', label: 'Ringkasan dan alarm', hint: 'Lencana status perangkat dan daftar alarm' },
      { id: 'kesehatan.madi', label: 'MADI dan grafik suhu', hint: 'Port MADI dan grafik suhu modul' },
      { id: 'kesehatan.perangkat', label: 'Tegangan, suhu, kipas, kartu I/O', hint: 'Detail perangkat keras' },
      { id: 'kesehatan.jaringan', label: 'Jaringan dan sinkronisasi', hint: 'Port jaringan, PTP, dan alamat IP (sensitif)' },
    ],
  },
  {
    page: 'riwayat',
    title: 'Riwayat',
    items: [
      { id: 'riwayat.lihat', label: 'Lihat tab Riwayat', hint: 'Akses tab dan tabel riwayat' },
      { id: 'riwayat.unduh', label: 'Unduh CSV', hint: 'Tombol Unduh CSV' },
    ],
  },
] as const satisfies readonly PermissionGroup[]

export type Permission = (typeof PERMISSION_GROUPS)[number]['items'][number]['id']

export const ALL_PERMISSIONS: Permission[] = PERMISSION_GROUPS.flatMap((g) => g.items.map((i) => i.id))

export type Role = 'admin' | 'user'
export interface AccessHolder {
  role: Role
  permissions: readonly string[]
}

const KNOWN: ReadonlySet<string> = new Set(ALL_PERMISSIONS)

export function sanitizePermissions(raw: unknown): Permission[] {
  if (!Array.isArray(raw)) return []
  return [...new Set(raw.filter((p): p is Permission => typeof p === 'string' && KNOWN.has(p)))]
}

const pageOf = (p: Permission): ContentPage => p.split('.')[0] as ContentPage

/** Izin blok tanpa izin lihat tab-nya tidak berguna; dibuang agar jumlah izin yang tampil sesuai kenyataan. */
export function dropOrphanPermissions(perms: Permission[]): Permission[] {
  return perms.filter((p) => perms.includes(`${pageOf(p)}.lihat` as Permission))
}

export function hasPermission(who: AccessHolder, p: Permission): boolean {
  if (who.role === 'admin') return true
  return who.permissions.includes(p) && who.permissions.includes(`${pageOf(p)}.lihat`)
}

const ADMIN_ONLY_PAGES: AppPage[] = ['pengguna', 'notifikasi', 'katalog']
const CONTENT_PAGES: ContentPage[] = ['studio', 'transmisi', 'kesehatan', 'riwayat']

export function allowedPages(who: AccessHolder): AppPage[] {
  const pages: AppPage[] = CONTENT_PAGES.filter((p) => hasPermission(who, `${p}.lihat`))
  return who.role === 'admin' ? [...pages, ...ADMIN_ONLY_PAGES] : pages
}

/** Tab yang diminta bila boleh; kalau tidak, tab pertama yang boleh; null bila tidak ada satu pun. */
export function resolvePage(who: AccessHolder, wanted: AppPage): AppPage | null {
  const pages = allowedPages(who)
  return pages.includes(wanted) ? wanted : (pages[0] ?? null)
}
