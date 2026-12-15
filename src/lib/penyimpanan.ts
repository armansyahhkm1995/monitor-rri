// Baca/tulis penyimpanan peramban dengan aman: gagal membaca memakai nilai bawaan, gagal menulis tidak melempar.
export interface StorageLike {
  getItem: (key: string) => string | null
  setItem: (key: string, value: string) => void
}

const browserStorage = (): StorageLike => localStorage

export function loadStored<T>(key: string, parse: (raw: string | null) => T | null, fallback: T, storage: StorageLike = browserStorage()): T {
  try {
    return parse(storage.getItem(key)) ?? fallback
  } catch {
    return fallback
  }
}

/** true bila tersimpan; false bila penyimpanan tidak tersedia atau penuh. */
export function saveStored(key: string, value: unknown, storage: StorageLike = browserStorage()): boolean {
  try {
    storage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}

export function parseJson<T>(raw: string | null): T | null {
  if (!raw) return null
  try {
    return JSON.parse(raw) as T
  } catch {
    return null
  }
}
