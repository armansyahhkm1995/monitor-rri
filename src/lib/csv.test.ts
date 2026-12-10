import { describe, it, expect } from 'vitest'
import { toCsv, paginate } from './csv'

describe('toCsv', () => {
  it('memberi tanda kutip dan menggandakan kutip di dalam sel', () => {
    expect(toCsv(['a', 'b'], [['x,y', 'say "hi"']])).toBe('a,b\r\n"x,y","say ""hi"""')
  })
  it('sel kosong untuk undefined', () => {
    expect(toCsv(['a'], [[undefined]])).toBe('a\r\n')
  })
})

describe('paginate', () => {
  it('memotong halaman dan membatasi nomor halaman', () => {
    const r = paginate([1, 2, 3, 4, 5], 9, 2)
    expect(r.items).toEqual([5])
    expect(r.page).toBe(3)
    expect(r.pages).toBe(3)
  })
  it('daftar kosong tetap 1 halaman', () => {
    expect(paginate([], 1, 10).pages).toBe(1)
  })
})
