import React, { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react'
import type {
  Alert,
  AppPage,
  AppUser,
  AuditLogItem,
  Scenario,
  Studio,
  StatusEvent,
} from '../types'
import { DEFAULT_THRESHOLDS, INITIAL_AUDIT, INITIAL_STUDIOS, INITIAL_USERS } from '../data/mockData'
import { stepStudio, type Runtime } from '../sim/engine'
import { acknowledge, syncAlerts, closeAlertsFor } from '../lib/alerts'
import { sanitizeList, sanitizeThresholds } from '../lib/validate'
import { listenBlockReason, nextListening, nextListeningOnNavigate } from '../lib/listen'
import { canRemoveUser, findDuplicateUser } from '../lib/users'
import type { Thresholds } from '../lib/status'

const LS = {
  auth: 'monitor.auth',
  studios: 'monitor.studios',
  users: 'monitor.users',
  thresholds: 'monitor.thresholds',
  audit: 'monitor.audit',
  alerts: 'monitor.alerts',
  events: 'monitor.events',
}

const isObj = (x: unknown): x is never => typeof x === 'object' && x !== null
const isUser = (x: unknown): x is AppUser => isObj(x) && typeof (x as AppUser).id === 'string' && typeof (x as AppUser).name === 'string'
const isStudio = (x: unknown): x is Studio =>
  isObj(x) && typeof (x as Studio).id === 'string' && typeof (x as Studio).name === 'string' && Array.isArray((x as Studio).channels)

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

function save(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* penyimpanan penuh atau dinonaktifkan: abaikan */
  }
}

let idCounter = 0
const genId = (prefix: string) => `${prefix}_${Date.now().toString(36)}${(idCounter++).toString(36)}`

export interface NewStudioInput {
  name: string
  emberPath: string
  streamAddr: string
}

export interface NewUserInput {
  name: string
  email: string
  nip?: string
  password: string
}

interface AppContextType {
  currentPage: AppPage
  setCurrentPage: (page: AppPage) => void
  selectedStudioId: string | null
  openStudio: (id: string) => void
  isMobileNavOpen: boolean
  setIsMobileNavOpen: (open: boolean) => void

  isAuthenticated: boolean
  currentUser: AppUser
  login: (identity: string, password: string) => boolean
  logout: () => void

  studios: Studio[]
  runtimes: Record<string, Runtime>
  scenarios: Record<string, Scenario>
  setScenario: (studioId: string, scenario: Scenario) => void
  resetSimulation: () => void
  serverUp: boolean
  setServerUp: (up: boolean) => void
  danteUp: boolean
  setDanteUp: (up: boolean) => void
  lastServerUpdate: number

  alerts: Alert[]
  events: StatusEvent[]
  acknowledgeAlert: (id: string, note?: string) => void

  listeningStudioId: string | null
  startListening: (studioId: string) => string | null
  stopListening: () => void

  users: AppUser[]
  addUser: (input: NewUserInput) => { ok: boolean; reason?: string }
  updateUser: (id: string, input: { name: string; email: string; nip: string; password?: string }) => { ok: boolean; reason?: string }
  removeUser: (id: string) => { ok: boolean; reason?: string }
  toggleUserStatus: (id: string) => { ok: boolean; reason?: string }

  addStudio: (input: NewStudioInput) => void
  removeStudio: (id: string) => void
  setStudioEnabled: (id: string, enabled: boolean) => void

  thresholds: Thresholds
  setThresholds: (t: Thresholds) => void

  auditLog: AuditLogItem[]
  logActivity: (category: string, detail: string) => void
}

const AppContext = createContext<AppContextType | undefined>(undefined)

const EMPTY_USER: AppUser = { id: '', name: '', email: '', role: 'admin', status: 'aktif' }

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentPage, setPage] = useState<AppPage>('dashboard')
  const [selectedStudioId, setSelectedStudioId] = useState<string | null>(null)
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false)

  const [authUserId, setAuthUserId] = useState<string | null>(() => load<string | null>(LS.auth, null))
  const [users, setUsers] = useState<AppUser[]>(() => sanitizeList(load<unknown>(LS.users, null), isUser, INITIAL_USERS))
  const [studios, setStudios] = useState<Studio[]>(() => sanitizeList(load<unknown>(LS.studios, null), isStudio, INITIAL_STUDIOS))
  const [thresholds, setThresholdsState] = useState<Thresholds>(() => sanitizeThresholds(load<unknown>(LS.thresholds, null), DEFAULT_THRESHOLDS))
  const [auditLog, setAuditLog] = useState<AuditLogItem[]>(() => sanitizeList(load<unknown>(LS.audit, null), isObj, INITIAL_AUDIT))
  const [alerts, setAlerts] = useState<Alert[]>(() => sanitizeList(load<unknown>(LS.alerts, null), isObj, []))
  const [events, setEvents] = useState<StatusEvent[]>(() => sanitizeList(load<unknown>(LS.events, null), isObj, []))

  const [scenarios, setScenarios] = useState<Record<string, Scenario>>({})
  const [serverUp, setServerUp] = useState(true)
  const [danteUp, setDanteUp] = useState(true)
  const [runtimes, setRuntimes] = useState<Record<string, Runtime>>({})
  const [lastServerUpdate, setLastServerUpdate] = useState(() => Date.now())
  const [listeningStudioId, setListening] = useState<string | null>(null)

  // Ref agar interval selalu membaca nilai terbaru tanpa dibuat ulang
  const ref = useRef({ studios, scenarios, serverUp, thresholds, alerts, runtimes })
  ref.current = { studios, scenarios, serverUp, thresholds, alerts, runtimes }

  const currentUser = users.find((u) => u.id === authUserId) ?? EMPTY_USER
  const isAuthenticated = !!authUserId && !!users.find((u) => u.id === authUserId)

  useEffect(() => save(LS.auth, authUserId), [authUserId])
  useEffect(() => save(LS.users, users), [users])
  useEffect(() => save(LS.studios, studios), [studios])
  useEffect(() => save(LS.thresholds, thresholds), [thresholds])
  useEffect(() => save(LS.audit, auditLog.slice(0, 300)), [auditLog])
  useEffect(() => save(LS.alerts, alerts.slice(-200)), [alerts])
  useEffect(() => save(LS.events, events.slice(0, 300)), [events])

  // Mesin simulasi: satu langkah per detik
  useEffect(() => {
    if (!isAuthenticated) return
    const tick = () => {
      const now = Date.now()
      const { studios: ss, scenarios: sc, serverUp: up, thresholds: th, alerts: al, runtimes: prev } = ref.current
      const next: Record<string, Runtime> = {}
      let alertsNext = al
      const newEvents: StatusEvent[] = []

      for (const s of ss.filter((x) => x.enabled)) {
        const r = stepStudio(prev[s.id], s, sc[s.id] ?? 'normal', up, now, th)
        next[s.id] = r
        if (up) {
          alertsNext = syncAlerts(alertsNext, s, r.derived, now, () => genId('al'))
          const before = prev[s.id]?.derived.status
          if (before && before !== r.derived.status) {
            newEvents.push({
              id: genId('ev'),
              studioId: s.id,
              studioName: s.name,
              at: now,
              from: before,
              to: r.derived.status,
            })
          }
        }
      }

      setRuntimes(next)
      if (up) {
        setLastServerUpdate(now)
        setAlerts(alertsNext)
        if (newEvents.length) setEvents((e) => [...newEvents, ...e])
      }
    }
    tick()
    const t = setInterval(tick, 1000)
    return () => clearInterval(t)
  }, [isAuthenticated])

  const logActivity = useCallback(
    (category: string, detail: string) => {
      setAuditLog((a) => [{ id: genId('au'), at: Date.now(), user: currentUser.name || 'Sistem', category, detail }, ...a])
    },
    [currentUser.name],
  )

  const setCurrentPage = useCallback((page: AppPage) => {
    setPage(page)
    setListening((cur) => nextListeningOnNavigate(cur, page))
  }, [])

  const openStudio = useCallback(
    (id: string) => {
      setSelectedStudioId(id)
      setCurrentPage('studio_detail')
    },
    [setCurrentPage],
  )

  const login = (identity: string, password: string) => {
    const id = identity.trim().toLowerCase()
    const u = users.find(
      (x) => (x.email.toLowerCase() === id || x.nip === id) && x.password === password && x.status === 'aktif',
    )
    if (!u) return false
    setAuthUserId(u.id)
    setPage('dashboard')
    return true
  }

  const logout = () => {
    setAuthUserId(null)
    setListening(null)
    setPage('dashboard')
  }

  const setScenario = (studioId: string, scenario: Scenario) => {
    setScenarios((s) => ({ ...s, [studioId]: scenario }))
    const name = studios.find((x) => x.id === studioId)?.name ?? studioId
    logActivity('Simulasi', `Skenario ${name}: ${scenario}`)
  }

  const resetSimulation = () => {
    setScenarios({})
    setServerUp(true)
    setDanteUp(true)
    logActivity('Simulasi', 'Mengembalikan semua skenario ke normal')
  }

  const acknowledgeAlert = (id: string, note?: string) => {
    setAlerts((a) => acknowledge(a, id, currentUser.name, Date.now(), note))
    logActivity('Peringatan', `Acknowledge peringatan ${id}`)
  }

  // Mengembalikan alasan penolakan, atau null bila berhasil
  const startListening = (studioId: string): string | null => {
    const rt = runtimes[studioId]
    if (rt) {
      const reason = listenBlockReason(rt.derived)
      if (reason) return reason
    }
    setListening((cur) => nextListening(cur, studioId))
    return null
  }
  const stopListening = () => setListening(null)

  const addUser = (input: NewUserInput) => {
    if (!input.name.trim() || (!input.email.trim() && !input.nip?.trim()))
      return { ok: false, reason: 'Nama dan salah satu dari email atau NIP wajib diisi.' }
    if (!input.password) return { ok: false, reason: 'Kata sandi wajib diisi.' }
    if (findDuplicateUser(users, input.email, input.nip ?? '', undefined)) return { ok: false, reason: 'Email atau NIP sudah terdaftar.' }
    setUsers((u) => [...u, { id: genId('u'), name: input.name.trim(), email: input.email.trim(), nip: input.nip?.trim(), password: input.password, role: 'admin', status: 'aktif' }])
    logActivity('Pengguna', `Menambahkan pengguna ${input.name.trim()}`)
    return { ok: true }
  }

  const updateUser = (id: string, input: { name: string; email: string; nip: string; password?: string }) => {
    if (!input.name.trim() || (!input.email.trim() && !input.nip.trim()))
      return { ok: false, reason: 'Nama dan salah satu dari email atau NIP wajib diisi.' }
    if (findDuplicateUser(users, input.email, input.nip, id)) return { ok: false, reason: 'Email atau NIP sudah terdaftar.' }
    setUsers((u) =>
      u.map((x) =>
        x.id === id
          ? { ...x, name: input.name.trim(), email: input.email.trim(), nip: input.nip.trim() || undefined, password: input.password || x.password }
          : x,
      ),
    )
    logActivity('Pengguna', `Mengubah data pengguna ${input.name.trim()}`)
    return { ok: true }
  }

  const removeUser = (id: string) => {
    const check = canRemoveUser(users, id, currentUser.id)
    if (!check.ok) return check
    const name = users.find((u) => u.id === id)?.name ?? id
    setUsers((u) => u.filter((x) => x.id !== id))
    logActivity('Pengguna', `Menghapus pengguna ${name}`)
    return { ok: true }
  }

  const toggleUserStatus = (id: string) => {
    const target = users.find((u) => u.id === id)
    if (!target) return { ok: false, reason: 'Pengguna tidak ditemukan.' }
    if (target.status === 'aktif') {
      const check = canRemoveUser(users, id, currentUser.id)
      if (!check.ok) return { ok: false, reason: check.reason?.replace('dihapus', 'dinonaktifkan') }
    }
    const status = target.status === 'aktif' ? 'nonaktif' : 'aktif'
    setUsers((u) => u.map((x) => (x.id === id ? { ...x, status } : x)))
    logActivity('Pengguna', `${status === 'aktif' ? 'Mengaktifkan' : 'Menonaktifkan'} pengguna ${target.name}`)
    return { ok: true }
  }

  const addStudio = (input: NewStudioInput) => {
    const id = genId('studio')
    setStudios((s) => [
      ...s,
      {
        id,
        name: input.name.trim(),
        enabled: true,
        emberPath: input.emberPath.trim(),
        streamAddr: input.streamAddr.trim(),
        channels: [
          { id: `${id}c1`, name: 'Channel 1', on: false, faderDb: null },
          { id: `${id}c2`, name: 'Channel 2', on: false, faderDb: null },
        ],
      },
    ])
    logActivity('Studio', `Menambahkan studio ${input.name.trim()}`)
  }

  const removeStudio = (id: string) => {
    const name = studios.find((s) => s.id === id)?.name ?? id
    const now = Date.now()
    setStudios((s) => s.filter((x) => x.id !== id))
    setAlerts((a) => closeAlertsFor(a, id, now))
    setListening((cur) => (cur === id ? null : cur))
    logActivity('Studio', `Menghapus studio ${name}`)
  }

  const setStudioEnabled = (id: string, enabled: boolean) => {
    const name = studios.find((s) => s.id === id)?.name ?? id
    setStudios((s) => s.map((x) => (x.id === id ? { ...x, enabled } : x)))
    if (!enabled) {
      setAlerts((a) => closeAlertsFor(a, id, Date.now()))
      setListening((cur) => (cur === id ? null : cur))
    }
    logActivity('Studio', `${enabled ? 'Mengaktifkan' : 'Menonaktifkan'} studio ${name}`)
  }

  const setThresholds = (t: Thresholds) => {
    setThresholdsState(t)
    logActivity('Ambang peringatan', `Hening ${t.silenceSeconds} dtk pada ${t.silenceDb} dB, usang ${t.staleSeconds} dtk`)
  }

  const value: AppContextType = {
    currentPage,
    setCurrentPage,
    selectedStudioId,
    openStudio,
    isMobileNavOpen,
    setIsMobileNavOpen,
    isAuthenticated,
    currentUser,
    login,
    logout,
    studios,
    runtimes,
    scenarios,
    setScenario,
    resetSimulation,
    serverUp,
    setServerUp,
    danteUp,
    setDanteUp,
    lastServerUpdate,
    alerts,
    events,
    acknowledgeAlert,
    listeningStudioId,
    startListening,
    stopListening,
    users,
    addUser,
    updateUser,
    removeUser,
    toggleUserStatus,
    addStudio,
    removeStudio,
    setStudioEnabled,
    thresholds,
    setThresholds,
    auditLog,
    logActivity,
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export const useApp = () => {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp harus dipakai di dalam AppProvider')
  return ctx
}
