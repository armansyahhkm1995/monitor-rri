import type { AppUser, AuditLogItem, Studio } from '../types'
import type { Thresholds } from '../lib/status'

// Seluruh data di sini adalah data simulasi (proof of concept).
// Nama studio adalah placeholder sampai pemetaan nyata dari RRI diketahui.

const ch = (id: string, name: string, on: boolean, faderDb: number | null) => ({ id, name, on, faderDb })

export const INITIAL_STUDIOS: Studio[] = [
  {
    id: 'studio-1',
    name: 'Studio 1',
    enabled: true,
    emberPath: '1.1.1',
    streamAddr: 'rtsp://10.0.0.21/by-name/studio1',
    channels: [
      ch('s1c1', 'Mic Penyiar 1', true, -6),
      ch('s1c2', 'Mic Penyiar 2', true, -8.5),
      ch('s1c3', 'Mic Tamu', false, null),
      ch('s1c4', 'Playout', true, -12),
      ch('s1c5', 'Hybrid Telepon', false, null),
    ],
  },
  {
    id: 'studio-2',
    name: 'Studio 2',
    enabled: true,
    emberPath: '1.1.2',
    streamAddr: 'rtsp://10.0.0.21/by-name/studio2',
    channels: [
      ch('s2c1', 'Mic Penyiar', true, -5),
      ch('s2c2', 'Mic Tamu 1', true, -9),
      ch('s2c3', 'Mic Tamu 2', false, null),
      ch('s2c4', 'Playout', true, -14),
    ],
  },
  {
    id: 'studio-3',
    name: 'Studio 3',
    enabled: true,
    emberPath: '1.1.3',
    streamAddr: 'rtsp://10.0.0.21/by-name/studio3',
    channels: [
      ch('s3c1', 'Mic Newscaster', true, -4.5),
      ch('s3c2', 'Mic Reporter', false, null),
      ch('s3c3', 'Playout', true, -15),
    ],
  },
  {
    id: 'studio-4',
    name: 'Studio 4',
    enabled: true,
    emberPath: '1.1.4',
    streamAddr: 'rtsp://10.0.0.21/by-name/studio4',
    channels: [
      ch('s4c1', 'Mic Host', true, -7),
      ch('s4c2', 'Mic Narasumber', true, -10),
      ch('s4c3', 'Playout', false, null),
    ],
  },
  {
    id: 'studio-5',
    name: 'Studio 5',
    enabled: true,
    emberPath: '1.1.5',
    streamAddr: 'rtsp://10.0.0.21/by-name/studio5',
    channels: [
      ch('s5c1', 'Mic Penyiar', false, null),
      ch('s5c2', 'Mic Tamu', false, null),
      ch('s5c3', 'Playout', false, null),
    ],
  },
  {
    id: 'studio-6',
    name: 'Studio 6',
    enabled: true,
    emberPath: '1.1.6',
    streamAddr: 'rtsp://10.0.0.21/by-name/studio6',
    channels: [
      ch('s6c1', 'Mic Podcast 1', false, null),
      ch('s6c2', 'Mic Podcast 2', false, null),
    ],
  },
]

// Akun demo untuk prototype. Kata sandi disimpan terbuka karena tidak ada backend.
export const INITIAL_USERS: AppUser[] = [
  { id: 'u1', name: 'Cameron Newton', email: 'admin123@rri.co.id', nip: '198001012005011001', password: 'admin123', role: 'admin', status: 'aktif' },
  { id: 'u2', name: 'Dewi Lestari', email: 'dewi.lestari@rri.co.id', nip: '198505152010012002', password: 'admin123', role: 'admin', status: 'aktif' },
  { id: 'u3', name: 'Budi Santoso', email: 'budi.santoso@rri.co.id', nip: '197903202003121003', password: 'admin123', role: 'admin', status: 'nonaktif' },
]

export const DEFAULT_THRESHOLDS: Thresholds = {
  silenceDb: -50,
  silenceSeconds: 10,
  staleSeconds: 5,
}

export const INITIAL_AUDIT: AuditLogItem[] = [
  { id: 'au1', at: Date.now() - 86_400_000, user: 'Cameron Newton', category: 'Pengguna', detail: 'Menambahkan pengguna Dewi Lestari' },
  { id: 'au2', at: Date.now() - 82_800_000, user: 'Cameron Newton', category: 'Ambang peringatan', detail: 'Mengatur durasi hening menjadi 10 detik' },
]

export interface DanteDevice {
  id: string
  name: string
  studio: string
  clocking: 'Normal' | 'Peringatan'
  connectivity: 'Terhubung' | 'Terputus'
  latencyMs: number
  subscriptions: 'Normal' | 'Ada kesalahan'
}

// Bentuk mengikuti skema Dante Managed API (status perangkat), nilai simulasi.
export const DANTE_DEVICES: DanteDevice[] = [
  { id: 'd1', name: 'Power Core Jakarta', studio: 'Semua studio', clocking: 'Normal', connectivity: 'Terhubung', latencyMs: 1, subscriptions: 'Normal' },
  { id: 'd2', name: 'Stage Box Studio 1', studio: 'Studio 1', clocking: 'Normal', connectivity: 'Terhubung', latencyMs: 1, subscriptions: 'Normal' },
  { id: 'd3', name: 'Stage Box Studio 2', studio: 'Studio 2', clocking: 'Normal', connectivity: 'Terhubung', latencyMs: 1, subscriptions: 'Normal' },
  { id: 'd4', name: 'Stage Box Studio 3', studio: 'Studio 3', clocking: 'Normal', connectivity: 'Terhubung', latencyMs: 2, subscriptions: 'Normal' },
  { id: 'd5', name: 'Stage Box Studio 4', studio: 'Studio 4', clocking: 'Normal', connectivity: 'Terhubung', latencyMs: 1, subscriptions: 'Normal' },
  { id: 'd6', name: 'Stage Box Studio 5', studio: 'Studio 5', clocking: 'Normal', connectivity: 'Terhubung', latencyMs: 1, subscriptions: 'Normal' },
  { id: 'd7', name: 'Stage Box Studio 6', studio: 'Studio 6', clocking: 'Normal', connectivity: 'Terhubung', latencyMs: 1, subscriptions: 'Normal' },
]
