import { describe, expect, it } from 'vitest'
import { loadStored, saveStored, type StorageLike } from './penyimpanan'

const memory = (seed: Record<string, string> = {}): StorageLike & { data: Record<string, string> } => {
  const data = { ...seed }
  return { data, getItem: (k) => data[k] ?? null, setItem: (k, v) => void (data[k] = v) }
}
const parseNumber = (raw: string | null) => (raw === null ? null : Number(raw))

describe('penyimpanan', () => {
  it('membaca nilai yang tersimpan lewat parser', () => {
    expect(loadStored('k', parseNumber, 0, memory({ k: '5' }))).toBe(5)
  })
  it('memakai nilai bawaan bila kosong, parser menolak, atau penyimpanan error', () => {
    expect(loadStored('k', parseNumber, 7, memory())).toBe(7)
    expect(loadStored('k', () => null, 7, memory({ k: '5' }))).toBe(7)
    const rusak: StorageLike = { getItem: () => { throw new Error('diblokir') }, setItem: () => {} }
    expect(loadStored('k', parseNumber, 7, rusak)).toBe(7)
  })
  it('menyimpan sebagai JSON dan mengembalikan false bila penyimpanan gagal', () => {
    const s = memory()
    expect(saveStored('k', { a: 1 }, s)).toBe(true)
    expect(s.data.k).toBe('{"a":1}')
    const penuh: StorageLike = { getItem: () => null, setItem: () => { throw new Error('penuh') } }
    expect(saveStored('k', 1, penuh)).toBe(false)
  })
})
