export type ToastType = 'success' | 'warning' | 'error' | 'info'

export interface ToastMessage {
  id: string
  type: ToastType
  title: string
  message: string
  duration?: number
  actionLabel?: string
  onAction?: () => void
}

export type AppPage =
  | 'dashboard'
  | 'studio_detail'
  | 'wall'
  | 'peringatan'
  | 'riwayat'
  | 'kesehatan'
  | 'pengguna'
  | 'studio_setting'
  | 'ambang'
  | 'koneksi'
  | 'simulasi'

export type Scenario = 'normal' | 'hening' | 'ember_putus' | 'stream_gagal'

export type AlertKind = 'hening' | 'stream_gagal' | 'ember_putus'

export interface Alert {
  id: string
  studioId: string
  studioName: string
  kind: AlertKind
  level: 'kritis' | 'peringatan'
  startedAt: number
  resolvedAt?: number
  ackBy?: string
  ackAt?: number
  ackNote?: string
}

export interface StatusEvent {
  id: string
  studioId: string
  studioName: string
  at: number
  from: string | null
  to: string
}

export interface AppUser {
  id: string
  name: string
  email: string
  nip?: string
  password?: string
  role: 'admin'
  status: 'aktif' | 'nonaktif'
}

export interface Channel {
  id: string
  name: string
  on: boolean
  faderDb: number | null
}

export interface Studio {
  id: string
  name: string
  enabled: boolean
  emberPath: string
  streamAddr: string
  channels: Channel[]
}

export interface AuditLogItem {
  id: string
  at: number
  user: string
  category: string
  detail: string
}
