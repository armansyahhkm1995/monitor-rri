// Penjaga tipe kecil untuk membaca JSON dari luar: nilai yang bentuknya salah diperlakukan sebagai kosong.
export type Obj = Record<string, unknown>
export const isObj = (x: unknown): x is Obj => typeof x === 'object' && x !== null && !Array.isArray(x)
export const num = (x: unknown): number | null => (typeof x === 'number' && Number.isFinite(x) ? x : null)
export const str = (x: unknown): string => (typeof x === 'string' ? x : '')
export const bool = (x: unknown): boolean => x === true
