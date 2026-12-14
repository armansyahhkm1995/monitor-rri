import { describe, expect, it } from 'vitest'
import { tempAxis, tempScale } from './sumbu'

describe('tempAxis', () => {
  it('membulatkan batas ke kelipatan 5 dan memberi tanda tiap 5', () => {
    const a = tempAxis(33, 48)
    expect(a.lo).toBe(30)
    expect(a.hi).toBe(50)
    expect(a.ticks).toEqual([30, 35, 40, 45, 50])
  })
  it('nilai yang tepat di kelipatan 5 tidak digeser', () => {
    expect(tempAxis(30, 50)).toEqual({ lo: 30, hi: 50, ticks: [30, 35, 40, 45, 50] })
  })
  it('tetap memberi minimal dua tanda bila semua nilai sama', () => {
    const a = tempAxis(40, 40)
    expect(a.hi).toBeGreaterThan(a.lo)
    expect(a.ticks.length).toBeGreaterThanOrEqual(2)
  })
})

describe('tempScale', () => {
  it('menyertakan batas bila suhu tertinggi mendekatinya', () => {
    const s = tempScale([48, 52], 60)
    expect(s.showLimit).toBe(true)
    expect(s.hi).toBeGreaterThanOrEqual(60)
  })
  it('menyembunyikan batas dan memadatkan sumbu bila suhu masih jauh di bawahnya', () => {
    const s = tempScale([33, 45], 60)
    expect(s.showLimit).toBe(false)
    expect(s.hi).toBe(50)
    expect(s.lo).toBe(30)
  })
  it('batas tepat di ambang 10 derajat masih disertakan', () => {
    expect(tempScale([50], 60).showLimit).toBe(true)
  })
})
