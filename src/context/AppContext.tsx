import React, { createContext, useContext, useMemo, useRef, useState } from 'react'
import type { AppPage } from '../types'
import { useAuth } from './AuthContext'
import {
  DEFAULT_HEALTH_LIMITS,
  healthAlarms,
  silenceAlarms,
  withView,
  DEFAULT_SILENCE_SECONDS,
  parseHealth,
  parseStudios,
  type Health,
  type HealthAlarm,
  type ViewRoom,
  type StudioFeed,
  type RoomView,
} from '../lib/lawo'
import { connectionState, type Connection } from '../lib/koneksi'
import { overallStatus, parsePantauan, pcAlarmAlerts, type Overall, type Pantauan } from '../lib/pantauan'
import { parsePerangkat, type Perangkat } from '../lib/perangkat'
import { diffStatuses, type StatusEvent } from '../lib/riwayat'
import type { Toast } from '../lib/toast'
import { createFetchJson, IS_DEMO } from '../lib/sumber'
import {
  POLL_DATA_MS,
  POLL_PANTAUAN_DEMO_MS,
  POLL_PANTAUAN_LIVE_MS,
  POLL_PERANGKAT_DEMO_MS,
  POLL_PERANGKAT_LIVE_MS,
  POLL_STUDIO_MS,
} from '../lib/konfigurasi'
import { seedHistory } from '../mock/pantauan'
import { useClock } from '../hooks/useClock'
import { usePolling } from '../hooks/usePolling'
import { useAlarmToasts } from '../hooks/useAlarmToasts'

interface AppContextType {
  currentPage: AppPage
  setCurrentPage: (page: AppPage) => void
  /** Layar penuh untuk layar dinding: sembunyikan tab dan header */
  wall: boolean
  setWall: (on: boolean) => void
  isMobileNavOpen: boolean
  setIsMobileNavOpen: (open: boolean) => void

  /** null = belum ada respons pertama */
  feed: StudioFeed | null
  rooms: ViewRoom[]
  /** false bila data sudah usang (lihat `connection`): semua angka adalah data terakhir */
  appUp: boolean
  connection: Connection
  lastUpdateMs: number | null
  nowMs: number
  /** null = belum ada atau sumber data ini tidak menyediakannya */
  pantauan: Pantauan | null
  perangkat: Perangkat | null
  health: Health | null
  alarms: HealthAlarm[]
  overall: Overall
  events: StatusEvent[]
  limits: typeof DEFAULT_HEALTH_LIMITS
  toasts: Toast[]
  dismissToast: (id: number) => void
}

const AppContext = createContext<AppContextType | undefined>(undefined)

/** Data dan status tampilan untuk satu sesi masuk. Dipasang dengan `key` akun, jadi keluar lalu masuk memulai dari keadaan bersih. */
export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [startedMs] = useState(() => Date.now())
  const fetchJson = useMemo(() => createFetchJson(startedMs), [startedMs])
  const nowMs = useClock()
  const { can, pages } = useAuth()
  const [currentPage, setCurrentPage] = useState<AppPage>(() => pages[0] ?? 'studio')
  const [wall, setWall] = useState(false)
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false)

  const [feed, setFeed] = useState<StudioFeed | null>(null)
  const [healthJson, setHealthJson] = useState<unknown>(null)
  const [pantauan, setPantauan] = useState<Pantauan | null>(null)
  const [perangkat, setPerangkat] = useState<Perangkat | null>(null)
  const [failing, setFailing] = useState(false)
  const [lastUpdateMs, setLastUpdateMs] = useState<number | null>(null)
  const limits = DEFAULT_HEALTH_LIMITS
  // Studio yang pernah aktif sejak halaman dibuka: syarat untuk status Terputus
  const [everActive, setEverActive] = useState<ReadonlySet<string>>(new Set())
  const [events, setEvents] = useState<StatusEvent[]>(() => (IS_DEMO ? seedHistory(Date.now()) : []))
  const everActiveRef = useRef<ReadonlySet<string>>(new Set())
  const lastView = useRef<ReadonlyMap<string, RoomView>>(new Map())

  usePolling(
    fetchJson,
    '/api/studio',
    POLL_STUDIO_MS,
    (json) => {
      const f = parseStudios(json)
      setFeed(f)
      const added = f.rooms.filter((r) => r.status === 'aktif' && !everActiveRef.current.has(r.id)).map((r) => r.id)
      if (added.length) {
        everActiveRef.current = new Set([...everActiveRef.current, ...added])
        setEverActive(everActiveRef.current)
      }
      // Riwayat mencatat status yang sama dengan yang tampil di halaman Studio (empat tingkat)
      const { events: fresh, next } = diffStatuses(lastView.current, withView(f.rooms, everActiveRef.current, DEFAULT_SILENCE_SECONDS), Date.now())
      lastView.current = next
      if (fresh.length) setEvents((cur) => [...cur, ...fresh])
      setLastUpdateMs(Date.now())
      setFailing(false)
    },
    () => setFailing(true),
  )
  usePolling(fetchJson, '/api/data', POLL_DATA_MS, setHealthJson, () => undefined)
  // Sumber data live (API PoCo Monitor) belum punya dua jalur ini: gagal berarti "tidak tersedia", bukan gangguan
  usePolling(fetchJson, '/api/pantauan', IS_DEMO ? POLL_PANTAUAN_DEMO_MS : POLL_PANTAUAN_LIVE_MS, (j) => setPantauan(parsePantauan(j)), () => setPantauan(null))
  usePolling(fetchJson, '/api/perangkat', IS_DEMO ? POLL_PERANGKAT_DEMO_MS : POLL_PERANGKAT_LIVE_MS, (j) => setPerangkat(parsePerangkat(j)), () => setPerangkat(null))

  const connection = connectionState({ failing, lastOkMs: lastUpdateMs, startedMs, nowMs })
  const appUp = connection !== 'usang'

  const health = useMemo(() => (healthJson === null ? null : parseHealth(healthJson, limits)), [healthJson, limits])
  const alarms = useMemo(() => (health ? healthAlarms(health, limits) : []), [health, limits])
  const rooms = useMemo(() => withView(feed?.rooms ?? [], everActive, DEFAULT_SILENCE_SECONDS), [feed, everActive])
  const hening = useMemo(() => silenceAlarms(rooms), [rooms])
  const pcAlerts = useMemo(() => pcAlarmAlerts(pantauan?.alarms ?? []), [pantauan])
  // Ringkasan dan toast hanya menghitung area yang boleh dilihat pengguna ini
  const seesStudio = can('studio.ringkasan') || can('studio.kartu')
  const seesPcAlarms = can('transmisi.alarm_pc')
  const seesDeviceAlarms = can('kesehatan.ringkasan')
  const overall = useMemo(
    () =>
      overallStatus({
        rooms: feed ? rooms : null,
        pcAlarms: seesPcAlarms ? (pantauan?.alarms ?? []) : [],
        deviceAlarms: seesDeviceAlarms ? alarms : [],
        connection,
      }),
    [feed, rooms, pantauan, alarms, connection, seesPcAlarms, seesDeviceAlarms],
  )

  const alertAlarms = useMemo(
    () => [...(seesStudio ? hening : []), ...(seesPcAlarms ? pcAlerts : []), ...(seesDeviceAlarms ? alarms : [])],
    [hening, pcAlerts, alarms, seesStudio, seesPcAlarms, seesDeviceAlarms],
  )
  const { toasts, dismissToast } = useAlarmToasts(alertAlarms, nowMs)

  const value: AppContextType = {
    currentPage,
    setCurrentPage,
    wall,
    setWall,
    isMobileNavOpen,
    setIsMobileNavOpen,
    feed,
    rooms,
    appUp,
    connection,
    lastUpdateMs,
    nowMs,
    pantauan,
    perangkat,
    health,
    alarms,
    overall,
    events,
    limits,
    toasts,
    dismissToast,
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export const useApp = () => {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp harus dipakai di dalam AppProvider')
  return ctx
}
