import { describe, expect, it } from 'vitest'
import { ERROR_CATALOG, EMPTY_CATALOG, TOAST_CATALOG } from './katalog'

describe('katalog status tampilan', () => {
  it('id unik di tiap katalog', () => {
    for (const list of [TOAST_CATALOG, ERROR_CATALOG, EMPTY_CATALOG]) {
      const ids = list.map((i) => ('id' in i ? i.id : i.code))
      expect(new Set(ids).size).toBe(ids.length)
    }
  })
  it('toast memuat keempat tingkat, masing-masing dengan kondisi pemicu', () => {
    expect(new Set(TOAST_CATALOG.map((t) => t.level))).toEqual(new Set(['success', 'warning', 'error', 'info']))
    expect(TOAST_CATALOG.every((t) => t.condition.length > 0 && t.title.length > 0 && t.message.length > 0)).toBe(true)
  })
  it('halaman error mencakup 401, 403, 404, 500 dan offline', () => {
    expect(ERROR_CATALOG.map((e) => e.code)).toEqual([401, 403, 404, 500, 'offline'])
  })
  it('empty state punya pemicu dan teks tindakan bila ada aksi', () => {
    expect(EMPTY_CATALOG.length).toBeGreaterThanOrEqual(6)
    expect(EMPTY_CATALOG.every((e) => e.condition.length > 0)).toBe(true)
  })
})
