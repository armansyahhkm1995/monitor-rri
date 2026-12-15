import { describe, expect, it } from 'vitest'
import { checkSenderNumber, MAX_LOG_ENTRIES, parseLog, parseSender, withLogEntry, type LogEntry } from './notifikasi-sesi'

const entry = (id: number): LogEntry => ({ id, ms: id, to: 'A', kind: 'gangguan', ok: true })

describe('notifikasi-sesi', () => {
  it('parseSender menolak bentuk yang salah', () => {
    expect(parseSender('{"connected":true,"number":"+62"}')).toEqual({ connected: true, number: '+62' })
    expect(parseSender('{"connected":"ya"}')).toBeNull()
    expect(parseSender('bukan json')).toBeNull()
    expect(parseSender(null)).toBeNull()
  })
  it('parseLog membuang entri rusak dan membatasi jumlah', () => {
    const raw = JSON.stringify([entry(1), { id: 2 }, ...Array.from({ length: 30 }, (_, i) => entry(i + 10))])
    const log = parseLog(raw) ?? []
    expect(log.length).toBe(MAX_LOG_ENTRIES)
    expect(log.every((e) => typeof e.to === 'string')).toBe(true)
    expect(parseLog('{}')).toBeNull()
  })
  it('withLogEntry menaruh entri baru di depan dan memangkas yang lama', () => {
    let log: LogEntry[] = []
    for (let i = 1; i <= MAX_LOG_ENTRIES + 3; i++) log = withLogEntry(log, entry(i))
    expect(log).toHaveLength(MAX_LOG_ENTRIES)
    expect(log[0].id).toBe(MAX_LOG_ENTRIES + 3)
  })
  it('checkSenderNumber menolak nomor kurang dari 10 digit', () => {
    expect(checkSenderNumber('0812')).not.toBeNull()
    expect(checkSenderNumber('081200000001')).toBeNull()
    expect(checkSenderNumber('+62 812-0000-0001')).toBeNull()
  })
})
