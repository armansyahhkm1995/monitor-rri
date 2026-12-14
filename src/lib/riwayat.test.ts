import { describe, expect, it } from 'vitest'
import { diffStatuses, eventsCsv, filterEvents, type StatusEvent } from './riwayat'
import type { Room } from './lawo'

const r = (id: string, name: string, status: Room['status']): Room => ({ id, name, status, elapsedMs: 0, left: null, right: null })

describe('diffStatuses', () => {
  it('mencatat status awal setiap studio saat pertama terlihat', () => {
    const { events, next } = diffStatuses(new Map(), [r('pro-1', 'Pro 1', 'aktif'), r('pro-2', 'Pro 2', 'tidak_aktif')], 100)
    expect(events).toEqual([
      { tMs: 100, studio: 'Pro 1', status: 'aktif' },
      { tMs: 100, studio: 'Pro 2', status: 'tidak_aktif' },
    ])
    expect(next.get('pro-1')).toBe('aktif')
  })

  it('hanya mencatat studio yang statusnya berubah', () => {
    const prev = new Map([['pro-1', 'aktif' as const], ['pro-2', 'aktif' as const]])
    const { events, next } = diffStatuses(prev, [r('pro-1', 'Pro 1', 'aktif'), r('pro-2', 'Pro 2', 'tidak_aktif')], 200)
    expect(events).toEqual([{ tMs: 200, studio: 'Pro 2', status: 'tidak_aktif' }])
    expect(next.get('pro-2')).toBe('tidak_aktif')
  })

  it('tidak mengubah peta sebelumnya dan tidak mencatat apa pun bila tidak ada perubahan', () => {
    const prev = new Map([['pro-1', 'aktif' as const]])
    const { events } = diffStatuses(prev, [r('pro-1', 'Pro 1', 'aktif')], 300)
    expect(events).toEqual([])
    expect(prev.size).toBe(1)
  })
})

describe('filterEvents', () => {
  const evs: StatusEvent[] = [
    { tMs: 1, studio: 'Pro 1', status: 'aktif' },
    { tMs: 3, studio: 'Pro 2', status: 'aktif' },
    { tMs: 2, studio: 'Pro 1', status: 'tidak_aktif' },
  ]
  it('mengurutkan terbaru di atas', () => {
    expect(filterEvents(evs, '').map((e) => e.tMs)).toEqual([3, 2, 1])
  })
  it('mencari nama studio tanpa membedakan huruf', () => {
    expect(filterEvents(evs, 'pro 1').map((e) => e.tMs)).toEqual([2, 1])
  })
})

describe('eventsCsv', () => {
  it('membuat CSV dengan label status berbahasa Indonesia', () => {
    const csv = eventsCsv([{ tMs: Date.UTC(2026, 11, 14, 0, 0, 0), studio: 'Pro 1', status: 'tidak_aktif' }])
    const [head, row] = csv.split('\r\n')
    expect(head).toBe('Waktu (WIB),Studio,Status')
    expect(row).toContain('Pro 1,Tidak aktif')
  })
})
