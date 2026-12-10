import { describe, it, expect } from 'vitest'
import { meterPercent, meterTone, formatDb } from './meter'

describe('meterPercent', () => {
  it('memetakan -60 dB ke 0 dan 0 dB ke 100', () => {
    expect(meterPercent(-60)).toBe(0)
    expect(meterPercent(0)).toBe(100)
    expect(meterPercent(-30)).toBe(50)
  })
  it('membatasi nilai di luar rentang dan null menjadi 0', () => {
    expect(meterPercent(-90)).toBe(0)
    expect(meterPercent(6)).toBe(100)
    expect(meterPercent(null)).toBe(0)
  })
})

describe('meterTone', () => {
  it('ok di bawah -12, warn sampai -6, hot di atas -6', () => {
    expect(meterTone(-20)).toBe('ok')
    expect(meterTone(-9)).toBe('warn')
    expect(meterTone(-3)).toBe('hot')
  })
})

describe('formatDb', () => {
  it('format satu desimal, penanda di bawah -60 dan strip untuk null', () => {
    expect(formatDb(-12.34)).toBe('-12.3 dB')
    expect(formatDb(-75)).toBe('< -60 dB')
    expect(formatDb(null)).toBe('—')
  })
})
