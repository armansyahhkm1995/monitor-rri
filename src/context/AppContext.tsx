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
  type ViewRoom,
  type StudioFeed,
} from '../lib/lawo'
import { dataAt, studioAt, type Recording } from '../lib/replay'
import rekaman from '../mock/rekaman.json'

// Kosong = alamat yang sama dengan halaman ini (dilayani aplikasi PoCo Monitor).
const API = (import.meta.env.VITE_API_BASE as string | undefined) ?? ''

// Bawaan: mode demo, memutar ulang data contoh tanpa server (dev, build, dan hosting statis).
// Data langsung dari API PoCo Monitor hanya dengan mode "live": `npm run dev:live` atau `npm run build:live`.
export const IS_DEMO = import.meta.env.MODE !== 'live'
const BEGAN = Date.now()

async function getJson(path: string): Promise<unknown> {
  if (IS_DEMO) {
    const rec = rekaman as unknown as Recording
    return path === '/api/studio' ? studioAt(rec, BEGAN, Date.now()) : dataAt(rec, BEGAN, Date.now())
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
function usePolling(path: string, ms: number, onOk: (json: unknown) => void, onFail: () => void) {
  const cb = useRef({ onOk, onFail })
  useEffect(() => {
    cb.current = { onOk, onFail }
  })
  useEffect(() => {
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
  }, [path, ms])
}

export interface Toast {
  id: number
  level: 'kritis' | 'peringatan'
  text: string
}

export interface AttentionItem {
  id: string
  level: 'kritis' | 'peringatan'
  title: string
  text: string
}

interface AppContextType {
  currentPage: AppPage
  setCurrentPage: (page: AppPage) => void
  selectedRoomId: string | null
  openRoom: (id: string) => void
  isMobileNavOpen: boolean
  setIsMobileNavOpen: (open: boolean) => void

  /** null = belum ada respons pertama */
  feed: StudioFeed | null
  rooms: ViewRoom[]
  /** false bila aplikasi PoCo Monitor tidak menjawab: semua angka adalah data terakhir */
  appUp: boolean
  lastUpdateMs: number | null
  health: Health | null
  alarms: HealthAlarm[]
  attention: AttentionItem[]
  limits: typeof DEFAULT_HEALTH_LIMITS
  toasts: Toast[]
  dismissToast: (id: number) => void
}

const AppContext = createContext<AppContextType | undefined>(undefined)

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentPage, setPage] = useState<AppPage>('dashboard')
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null)
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false)

  const [feed, setFeed] = useState<StudioFeed | null>(null)
  const [healthJson, setHealthJson] = useState<unknown>(null)
  const [appUp, setAppUp] = useState(true)
  const [lastUpdateMs, setLastUpdateMs] = useState<number | null>(null)
  const limits = DEFAULT_HEALTH_LIMITS
  const [toasts, setToasts] = useState<Toast[]>([])
  const activeKeys = useRef<ReadonlySet<string>>(new Set())
  const nextToastId = useRef(1)
  // Studio yang pernah aktif sejak halaman dibuka: syarat untuk status Perlu perhatian
  const [everActive, setEverActive] = useState<ReadonlySet<string>>(new Set())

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
      setLastUpdateMs(Date.now())
      setAppUp(true)
    },
    () => setAppUp(false),
  )
  usePolling('/api/data', 3000, setHealthJson, () => undefined)

  const health = useMemo(() => (healthJson === null ? null : parseHealth(healthJson, limits)), [healthJson, limits])
  const alarms = useMemo(() => (health ? healthAlarms(health, limits) : []), [health, limits])
  const rooms = useMemo(() => withView(feed?.rooms ?? [], everActive, DEFAULT_SILENCE_SECONDS), [feed, everActive])
  const hening = useMemo(() => silenceAlarms(rooms), [rooms])

  const attention = useMemo<AttentionItem[]>(() => {
    const items: AttentionItem[] = rooms
      .filter((r) => r.view === 'perlu_perhatian')
      .map((r) => ({
        id: `hening-${r.id}`,
        level: 'kritis' as const,
        title: r.name,
        text: 'Tidak ada audio padahal sebelumnya aktif',
      }))
    rooms
      .filter((r) => r.view === 'tidak_terhubung')
      .forEach((r) =>
        items.push({
          id: `room-${r.id}`,
          level: 'peringatan' as const,
          title: r.name,
          text: feed?.reason || 'Level tidak terbaca dari VisTool',
        }),
      )
    alarms.forEach((a, i) => items.push({ id: `health-${i}`, level: a.level, title: 'Perangkat PoCo', text: a.text }))
    return items
  }, [rooms, feed, alarms])

  // Toast hanya untuk alarm yang baru muncul; alarm yang masih berlangsung tidak diulang
  useEffect(() => {
    const all = [...hening, ...alarms]
    const fresh = newAlarms(activeKeys.current, all)
    activeKeys.current = new Set(all.map((a) => a.key))
    if (fresh.length === 0) return
    const added = fresh.map((a) => ({ id: nextToastId.current++, level: a.level, text: a.text }))
    setToasts((cur) => [...cur, ...added])
    const timers = added.filter((t) => t.level === 'peringatan').map((t) => setTimeout(() => setToasts((cur) => cur.filter((x) => x.id !== t.id)), 12000))
    return () => timers.forEach(clearTimeout)
  }, [hening, alarms])
  const dismissToast = useCallback((id: number) => setToasts((cur) => cur.filter((t) => t.id !== id)), [])

  const setCurrentPage = useCallback((page: AppPage) => setPage(page), [])
  const openRoom = useCallback((id: string) => {
    setSelectedRoomId(id)
    setPage('studio_detail')
  }, [])

  const value: AppContextType = {
    currentPage,
    setCurrentPage,
    selectedRoomId,
    openRoom,
    isMobileNavOpen,
    setIsMobileNavOpen,
    feed,
    rooms,
    appUp,
    lastUpdateMs,
    health,
    alarms,
    attention,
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
