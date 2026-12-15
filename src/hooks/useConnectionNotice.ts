import { useEffect, useRef } from 'react'
import { useNotice } from '../context/NoticeContext'
import type { Connection } from '../lib/koneksi'

/** Memberi tahu sekali saat koneksi ke PoCo Monitor pulih setelah sempat usang. Effect diperlukan karena yang dideteksi adalah perubahan dari polling, bukan tindakan pengguna. */
export function useConnectionNotice(connection: Connection) {
  const { info } = useNotice()
  const hadOutage = useRef(false)
  useEffect(() => {
    if (connection === 'usang') hadOutage.current = true
    else if (connection === 'tersambung' && hadOutage.current) {
      hadOutage.current = false
      info('Koneksi pulih', 'Data kembali diperbarui dari aplikasi PoCo Monitor.')
    }
  }, [connection, info])
}
