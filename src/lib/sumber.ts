import { dataAt, studioAt, type Recording } from './replay'
import { applyStudio, isDown, parseSkenario, type Skenario } from './skenario'
import { FETCH_TIMEOUT_MS } from './konfigurasi'
import { pantauanAt, perangkatAt } from '../mock/pantauan'
import rekaman from '../mock/rekaman.json'

// Kosong = alamat yang sama dengan halaman ini (dilayani aplikasi PoCo Monitor).
const API = (import.meta.env.VITE_API_BASE as string | undefined) ?? ''

// Bawaan: mode demo, memutar ulang data contoh tanpa server (dev, build, dan hosting statis).
// Data langsung dari API PoCo Monitor hanya dengan mode "live": `npm run dev:live` atau `npm run build:live`.
export const IS_DEMO = import.meta.env.MODE !== 'live'
export const SKENARIO: Skenario = IS_DEMO ? parseSkenario(typeof location === 'undefined' ? '' : location.search) : 'normal'

export type FetchJson = (path: string) => Promise<unknown>

/** Pengambil data untuk satu sesi; `beganMs` adalah titik awal pemutaran data contoh. */
export function createFetchJson(beganMs: number): FetchJson {
  return async (path) => {
    if (IS_DEMO) {
      const now = Date.now()
      if (isDown(SKENARIO, beganMs, now)) throw new Error('putus')
      const rec = rekaman as unknown as Recording
      const studio = () => applyStudio(SKENARIO, studioAt(rec, beganMs, now), beganMs, now)
      if (path === '/api/studio') return studio()
      if (path === '/api/pantauan') return pantauanAt(studio(), now, SKENARIO)
      if (path === '/api/perangkat') return perangkatAt(now)
      return dataAt(rec, beganMs, now)
    }
    const ctl = new AbortController()
    const timer = setTimeout(() => ctl.abort(), FETCH_TIMEOUT_MS)
    try {
      const r = await fetch(API + path, { cache: 'no-store', signal: ctl.signal })
      if (!r.ok) throw new Error(String(r.status))
      return await r.json()
    } finally {
      clearTimeout(timer)
    }
  }
}
