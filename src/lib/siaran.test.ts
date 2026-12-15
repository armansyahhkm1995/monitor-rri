import { describe, expect, it } from 'vitest'
import { STREAM_URLS, streamUrlFor } from './siaran'

describe('streamUrlFor', () => {
  it('mengembalikan alamat siaran untuk Pro 1, Pro 2, dan Pro 4', () => {
    expect(streamUrlFor('pro-1')).toMatch(/^https:\/\/.+rrijakartapro1\.mp3$/)
    expect(streamUrlFor('pro-2')).toMatch(/rrijakartapro2\.mp3$/)
    expect(streamUrlFor('pro-4')).toMatch(/rrijakartapro4\.mp3$/)
  })
  it('null untuk ruangan tanpa siaran, termasuk nama bawaan objek', () => {
    expect(streamUrlFor('pro-3')).toBeNull()
    expect(streamUrlFor('constructor')).toBeNull()
    expect(streamUrlFor('')).toBeNull()
  })
  it('semua alamat memakai https', () => {
    for (const u of Object.values(STREAM_URLS)) expect(u.startsWith('https://')).toBe(true)
  })
})
