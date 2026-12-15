import { useState } from 'react'
import { usePersistentState } from './usePersistentState'
import { useNotice } from '../context/NoticeContext'
import { addRecipient, DEFAULT_CONFIG, parseConfig, removeRecipient, updateRecipient, type Config, type Kind, type Recipient } from '../lib/notifikasi'
import { checkSenderNumber, DEMO_SENDER, parseLog, parseSender, withLogEntry } from '../lib/notifikasi-sesi'

export const CONFIG_KEY = 'monitor.notifikasi'
export const SENDER_KEY = 'monitor.notifikasi.pengirim'
export const LOG_KEY = 'monitor.notifikasi.riwayat'

/** Seluruh data dan tindakan halaman Notifikasi WhatsApp. Halamannya hanya menggambar. */
export function useNotifikasi() {
  const notice = useNotice()
  const saveFailed = () => notice.error('Pengaturan tidak tersimpan', 'Perubahan hanya berlaku sampai halaman dimuat ulang.')
  const [config, setConfig] = usePersistentState(CONFIG_KEY, parseConfig, DEFAULT_CONFIG, saveFailed)
  const [sender, setSender] = usePersistentState(SENDER_KEY, parseSender, DEMO_SENDER, saveFailed)
  const [log, setLog] = usePersistentState(LOG_KEY, parseLog, [], saveFailed)
  const [testTo, setTestTo] = useState('')

  const selectedTest = config.recipients.find((r) => r.id === testTo) ?? config.recipients[0]

  const patch = (p: Partial<Omit<Config, 'recipients'>>) => setConfig((c) => ({ ...c, ...p }))
  const patchRecipient = (id: string, p: Parameters<typeof updateRecipient>[2]) => setConfig((c) => updateRecipient(c, id, p))

  /** Mengembalikan pesan galat, atau null bila penerima tertambah. */
  const add = (input: { name: string; kind: Kind; phone: string }): string | null => {
    const r = addRecipient(config, input)
    if (!r.ok) return r.error
    setConfig(r.config)
    notice.success('Penerima ditambahkan', `${input.name.trim()} akan menerima semua jenis gangguan. Atur jenisnya bila perlu.`)
    return null
  }

  const remove = (recipient: Recipient) => {
    setConfig((c) => removeRecipient(c, recipient.id))
    notice.success('Penerima dihapus', `${recipient.name} tidak akan menerima notifikasi lagi.`)
  }

  const detach = () => {
    setSender((s) => ({ ...s, connected: false }))
    notice.warning('Nomor pengirim dilepas', 'Gangguan dan laporan pagi berhenti terkirim sampai nomor disambungkan lagi.')
  }

  /** Mengembalikan pesan galat, atau null bila tersambung. */
  const connect = (number: string): string | null => {
    const error = checkSenderNumber(number)
    if (error) return error
    setSender({ connected: true, number: number.trim() })
    notice.success('Nomor pengirim tersambung', 'Notifikasi gangguan dan laporan pagi kembali dikirim.')
    return null
  }

  const sendTest = () => {
    if (!selectedTest) return
    if (!sender.connected) {
      notice.error('Pesan tes gagal', 'Nomor pengirim terputus. Sambungkan ulang lalu coba lagi.')
      return
    }
    const nowMs = Date.now()
    setLog((l) => withLogEntry(l, { id: nowMs, ms: nowMs, to: selectedTest.name, kind: 'gangguan', ok: true }))
    notice.success('Pesan tes terkirim', `Pesan contoh dikirim ke ${selectedTest.name}.`)
  }

  return { config, sender, log, selectedTest, setTestTo, patch, patchRecipient, add, remove, detach, connect, sendTest }
}
