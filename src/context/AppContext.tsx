import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import type { AppPage } from '../types'
import {
  DEFAULT_HEALTH_LIMITS,
  healthAlarms,
  newAlarms,
  silenceAlarms,
  withView,
  DEFAULT_SILENCE_SECONDS,
  parseHealth,
  parseStudios,
  type Health,
  type HealthAlarm,
  type StudioStatus,
  type ViewRoom,
  type StudioFeed,
} from '../lib/lawo'
import { dataAt, studioAt, type Recording } from '../lib/replay'
import { connectionState, type Connection } from '../lib/koneksi'
import { overallStatus, parsePantauan, pcAlarmAlerts, type Overall, type Pantauan } from '../lib/pantauan'
import { parsePerangkat, type Perangkat } from '../lib/perangkat'
import { diffStatuses, type StatusEvent } from '../lib/riwayat'
import { DEMO_ACCOUNTS, findAccount } from '../lib/auth'
import { applyStudio, isDown, parseSkenario, type Skenario } from '../lib/skenario'
import { pantauanAt, perangkatAt, seedHistory } from '../mock/pantauan'
import rekaman from '../mock/rekaman.json'

// Kosong = alamat yang sama dengan halaman ini (dilayani aplikasi PoCo Monitor).
const API = (import.meta.env.VITE_API_BASE as string | undefined) ?? ''

// Bawaan: mode demo, memutar ulang data contoh tanpa server (dev, build, dan hosting statis).
// Data langsung dari API PoCo Monitor hanya dengan mode "live": `npm run dev:live` atau `npm run build:live`.
export const IS_DEMO = import.meta.env.MODE !== 'live'
export const SKENARIO: Skenario = IS_DEMO ? parseSkenario(typeof location === 'undefined' ? '' : location.search) : 'normal'
// Titik awal skenario demo dan hitungan umur data; diatur ulang saat masuk agar skenario mulai dari login
let BEGAN = Date.now()
const AUTH_KEY = 'monitor.auth'
const savedAccount = (): string | null => {
  try {
    const id = localStorage.getItem(AUTH_KEY)
    return DEMO_ACCOUNTS.some((a) => a.id === id) ? id : null
  } catch {
    return null
  }
}

async function getJson(path: string): Promise<unknown> {
  if (IS_DEMO) {
    const now = Date.now()
    if (isDown(SKENARIO, BEGAN, now)) throw new Error('putus')
    const rec = rekaman as unknown as Recording
    const studio = () => applyStudio(SKENARIO, studioAt(rec, BEGAN, now), BEGAN, now)
    if (path === '/api/studio') return studio()
    if (path === '/api/pantauan') return pantauanAt(studio(), now, SKENARIO)
    if (path === '/api/perangkat') return perangkatAt(now)
    return dataAt(rec, BEGAN, now)
  }
  const ctl = new AbortController()
  const timer = setTimeout(() => ctl.abort(), 4000)
  try {
    const r = await fetch(API + path, { cache: 'no-store', signal: ctl.signal })
    if (!r.ok) throw new Error(String(r.status))
    return await r.json()
  } finally {
    clearTimeout(timer)
  }
}

// Polling berantai: permintaan berikutnya baru dijadwalkan setelah yang sebelumnya selesai
function usePolling(path: string, ms: number, onOk: (json: unknown) => void, onFail: () => void, enabled: boolean) {
  const cb = useRef({ onOk, onFail })
  useEffect(() => {
    cb.current = { onOk, onFail }
  })
  useEffect(() => {
    if (!enabled) return
    let alive = true
    let timer: ReturnType<typeof setTimeout> | undefined
    const tick = async () => {
      try {
        const json = await getJson(path)
        if (alive) cb.current.onOk(json)
      } catch {
        if (alive) cb.current.onFail()
      }
      if (alive) timer = setTimeout(tick, ms)
    }
    void tick()
    return () => {
      alive = false
      if (timer) clearTimeout(timer)
    }
  }, [path, ms, enabled])
}

export interface Toast {
  id: number
  level: 'kritis' | 'peringatan'
  text: string
}

interface AppContextType {
  isAuthenticated: boolean
  userName: string
  /** false bila NIP/email atau kata sandi tidak cocok */
  login: (identity: string, password: string) => boolean
  logout: () => void
  currentPage: AppPage
  setCurrentPage: (page: AppPage) => void
  /** Layar penuh untuk layar dinding: sembunyikan tab dan header */
  wall: boolean
  setWall: (on: boolean) => void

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

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [accountId, setAccountId] = useState<string | null>(savedAccount)
  const [startedMs, setStartedMs] = useState(BEGAN)
  const [currentPage, setPage] = useState<AppPage>('studio')
  const [wall, setWall] = useState(false)
  const isAuthenticated = accountId !== null
  const userName = DEMO_ACCOUNTS.find((a) => a.id === accountId)?.name ?? ''

  const [feed, setFeed] = useState<StudioFeed | null>(null)
  const [healthJson, setHealthJson] = useState<unknown>(null)
  const [pantauan, setPantauan] = useState<Pantauan | null>(null)
  const [perangkat, setPerangkat] = useState<Perangkat | null>(null)
  const [failing, setFailing] = useState(false)
  const [lastUpdateMs, setLastUpdateMs] = useState<number | null>(null)
  const [nowMs, setNowMs] = useState(() => Date.now())
  const limits = DEFAULT_HEALTH_LIMITS
  const [toasts, setToasts] = useState<Toast[]>([])
  const activeKeys = useRef<ReadonlySet<string>>(new Set())
  const nextToastId = useRef(1)
  // Studio yang pernah aktif sejak halaman dibuka: syarat untuk status Perlu perhatian
  const [everActive, setEverActive] = useState<ReadonlySet<string>>(new Set())
  const [events, setEvents] = useState<StatusEvent[]>(() => (IS_DEMO ? seedHistory(Date.now()) : []))
  const lastStatus = useRef<ReadonlyMap<string, StudioStatus>>(new Map())

  // Jam yang berdetak tiap detik, agar umur data dan status koneksi ikut diperbarui
  useEffect(() => {
    const id = setInterval(() => setNowMs(Date.now()), 1000)
    return () => clearInterval(id)
  }, [])

  usePolling(
    '/api/studio',
    1000,
    (json) => {
      const f = parseStudios(json)
      setFeed(f)
      setEverActive((prev) => {
        const add = f.rooms.filter((r) => r.status === 'aktif' && !prev.has(r.id)).map((r) => r.id)
        return add.length ? new Set([...prev, ...add]) : prev
      })
      const { events: fresh, next } = diffStatuses(lastStatus.current, f.rooms, Date.now())
      lastStatus.current = next
      if (fresh.length) setEvents((cur) => [...cur, ...fresh])
      setLastUpdateMs(Date.now())
      setFailing(false)
    },
    () => setFailing(true),
    isAuthenticated,
  )
  usePolling('/api/data', 3000, setHealthJson, () => undefined, isAuthenticated)
  // Sumber data live (API PoCo Monitor) belum punya dua jalur ini: gagal berarti "tidak tersedia", bukan gangguan
  usePolling('/api/pantauan', IS_DEMO ? 1000 : 10000, (j) => setPantauan(parsePantauan(j)), () => setPantauan(null), isAuthenticated)
  usePolling('/api/perangkat', IS_DEMO ? 3000 : 10000, (j) => setPerangkat(parsePerangkat(j)), () => setPerangkat(null), isAuthenticated)

  const connection = connectionState({ failing, lastOkMs: lastUpdateMs, startedMs, nowMs })
  const appUp = connection !== 'usang'

  const health = useMemo(() => (healthJson === null ? null : parseHealth(healthJson, limits)), [healthJson, limits])
  const alarms = useMemo(() => (health ? healthAlarms(health, limits) : []), [health, limits])
  const rooms = useMemo(() => withView(feed?.rooms ?? [], everActive, DEFAULT_SILENCE_SECONDS), [feed, everActive])
  const hening = useMemo(() => silenceAlarms(rooms), [rooms])
  const pcAlerts = useMemo(() => pcAlarmAlerts(pantauan?.alarms ?? []), [pantauan])
  const overall = useMemo(
    () => overallStatus({ rooms: feed ? rooms : null, pcAlarms: pantauan?.alarms ?? [], deviceAlarms: alarms, connection }),
    [feed, rooms, pantauan, alarms, connection],
  )

  // Toast hanya untuk alarm yang baru muncul; alarm yang masih berlangsung tidak diulang
  useEffect(() => {
    const all = [...hening, ...pcAlerts, ...alarms]
    const fresh = newAlarms(activeKeys.current, all)
    activeKeys.current = new Set(all.map((a) => a.key))
    if (fresh.length === 0) return
    const added = fresh.map((a) => ({ id: nextToastId.current++, level: a.level, text: a.text }))
    setToasts((cur) => [...cur, ...added])
    // Pengatur waktu tidak dibatalkan saat efek berjalan ulang: data diperbarui tiap detik dan toast harus tetap hilang sendiri
    for (const t of added.filter((x) => x.level === 'peringatan')) setTimeout(() => setToasts((cur) => cur.filter((x) => x.id !== t.id)), 12000)
  }, [hening, pcAlerts, alarms])
  const dismissToast = useCallback((id: number) => setToasts((cur) => cur.filter((t) => t.id !== id)), [])

  const login = (identity: string, password: string) => {
    const a = findAccount(DEMO_ACCOUNTS, identity, password)
    if (!a) return false
    BEGAN = Date.now()
    setStartedMs(BEGAN)
    try {
      localStorage.setItem(AUTH_KEY, a.id)
    } catch {
      // penyimpanan tidak tersedia: sesi hanya berlaku sampai halaman dimuat ulang
    }
    setPage('studio')
    setAccountId(a.id)
    return true
  }
  const logout = () => {
    try {
      localStorage.removeItem(AUTH_KEY)
    } catch {
      // abaikan
    }
    setWall(false)
    setPage('studio')
    setAccountId(null)
    // Keadaan sesi sebelumnya tidak dibawa ke login berikutnya
    setFeed(null)
    setPantauan(null)
    setPerangkat(null)
    setHealthJson(null)
    setFailing(false)
    setLastUpdateMs(null)
    setToasts([])
    activeKeys.current = new Set()
    lastStatus.current = new Map()
    setEverActive(new Set())
    setEvents(IS_DEMO ? seedHistory(Date.now()) : [])
  }

  const setCurrentPage = useCallback((page: AppPage) => setPage(page), [])

  const value: AppContextType = {
    isAuthenticated,
    userName,
    login,
    logout,
    currentPage,
    setCurrentPage,
    wall,
    setWall,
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
