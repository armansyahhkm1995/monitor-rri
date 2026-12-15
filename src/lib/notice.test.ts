import { describe, expect, it } from 'vitest'
import { addNotice, MAX_NOTICES, NOTICE_DURATION_MS, removeNotice, type Notice } from './notice'

const input = (level: Notice['level'], title = 'Judul') => ({ level, title, message: 'Pesan' })

describe('notice', () => {
  it('menambah notifikasi dengan id berurutan dan durasi sesuai tingkat', () => {
    const list = addNotice([], input('success'), 1)
    expect(list).toEqual([{ id: 1, level: 'success', title: 'Judul', message: 'Pesan', durationMs: NOTICE_DURATION_MS.success }])
  })

  it('error tampil lebih lama dari success, dan warning di antaranya', () => {
    expect(NOTICE_DURATION_MS.error).toBeGreaterThan(NOTICE_DURATION_MS.warning)
    expect(NOTICE_DURATION_MS.warning).toBeGreaterThan(NOTICE_DURATION_MS.success)
  })

  it('membuang yang paling lama bila melebihi batas', () => {
    let list: Notice[] = []
    for (let id = 1; id <= MAX_NOTICES + 2; id++) list = addNotice(list, input('info', `n${id}`), id)
    expect(list).toHaveLength(MAX_NOTICES)
    expect(list[0].title).toBe('n3')
  })

  it('menghapus berdasarkan id dan membiarkan sisanya', () => {
    const list = addNotice(addNotice([], input('success'), 1), input('error'), 2)
    expect(removeNotice(list, 1).map((n) => n.id)).toEqual([2])
    expect(removeNotice(list, 99)).toHaveLength(2)
  })
})
