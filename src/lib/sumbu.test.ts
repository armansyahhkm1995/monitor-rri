import { describe, expect, it } from 'vitest'
import { tempAxis } from './sumbu'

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
