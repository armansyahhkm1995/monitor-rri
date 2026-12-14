import React, { useEffect, useState } from 'react'
import { ChevronDown, Trash2, Users, User } from 'lucide-react'
import { Badge } from '../components/ui/badge'
import { Button } from '../components/ui/button'
import { Card } from '../components/ui/card'
import { Input } from '../components/ui/input'
import {
  addRecipient,
  ALL_JENIS,
  buildMessage,
  DEFAULT_CONFIG,
  formatPhone,
  JENIS_GANGGUAN,
  MAX_RECIPIENTS,
  parseConfig,
  removeRecipient,
  updateRecipient,
  validTime,
  type Config,
  type Kategori,
  type Kind,
  type PesanKind,
  type Recipient,
} from '../lib/notifikasi'
import { formatClock } from '../lib/utils'

const CONFIG_KEY = 'monitor.notifikasi'
const SENDER_KEY = 'monitor.notifikasi.pengirim'
const LOG_KEY = 'monitor.notifikasi.riwayat'
/** Nomor contoh untuk prototipe; bukan nomor sungguhan */
const DEMO_SENDER = '+62 812-0000-0001'
const COOLDOWN_OPTIONS = [5, 10, 15, 30, 60]
const KATEGORI: Kategori[] = ['Studio', 'Transmisi', 'Perangkat']

interface Sender {
  connected: boolean
  number: string
}
interface LogEntry {
  id: number
  ms: number
  to: string
  kind: PesanKind
  ok: boolean
}

function load<T>(key: string, parse: (raw: string | null) => T | null, fallback: T): T {
  try {
    return parse(localStorage.getItem(key)) ?? fallback
  } catch {
    return fallback
  }
}
function save(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // penyimpanan tidak tersedia: perubahan hanya berlaku sampai halaman dimuat ulang
  }
}
const parseJson = <T,>(raw: string | null): T | null => {
  if (!raw) return null
  try {
    return JSON.parse(raw) as T
  } catch {
    return null
  }
}
const parseSender = (raw: string | null): Sender | null => {
  const o = parseJson<Partial<Sender>>(raw)
  return o && typeof o.connected === 'boolean' && typeof o.number === 'string' ? { connected: o.connected, number: o.number } : null
}
const parseLog = (raw: string | null): LogEntry[] | null => {
  const a = parseJson<LogEntry[]>(raw)
  return Array.isArray(a) ? a.filter((e) => typeof e?.ms === 'number' && typeof e?.to === 'string').slice(0, 20) : null
}

const KIND_LABEL: Record<PesanKind, string> = { gangguan: 'Gangguan', pengingat: 'Pengingat', pemulihan: 'Pemulihan', laporan: 'Laporan pagi' }

const Toggle: React.FC<{ checked: boolean; onChange: (v: boolean) => void; label: string; disabled?: boolean }> = ({ checked, onChange, label, disabled }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={label}
    disabled={disabled}
    onClick={() => onChange(!checked)}
    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus:outline-none focus:ring-2 focus:ring-[#1866EF] focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${checked ? 'bg-[#1866EF]' : 'bg-slate-200'}`}
  >
    <span className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition ${checked ? 'translate-x-5' : 'translate-x-0'}`} />
  </button>
)

const selectCls = 'h-10 px-3 text-sm bg-white border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#0066FF] cursor-pointer'

const PREVIEWS: { kind: Exclude<PesanKind, 'pengingat'>; label: string }[] = [
  { kind: 'gangguan', label: 'Gangguan' },
  { kind: 'pemulihan', label: 'Pemulihan' },
  { kind: 'laporan', label: 'Laporan pagi' },
]

function sampleMessage(kind: PesanKind, reportTime: string): string {
  const waktu = kind === 'laporan' ? reportTime : '14:57'
  if (kind === 'laporan') return buildMessage('laporan', { waktu, ringkasan: 'Siaran aman. 6 dari 6 studio aktif, semua jalur transmisi bersuara, tidak ada alarm.' })
  if (kind === 'pengingat') return buildMessage('pengingat', { jenis: 'madi', detail: 'MADI 3 (Studio 2): tidak ada sinyal', waktu, durasi: '10 menit' })
  if (kind === 'pemulihan') return buildMessage('pemulihan', { jenis: 'madi', detail: 'MADI 3 (Studio 2) kembali normal', waktu: '15:10', durasi: '13 menit' })
  return buildMessage('gangguan', { jenis: 'madi', detail: 'MADI 3 (Studio 2): tidak ada sinyal', waktu })
}

export const NotifikasiPage: React.FC = () => {
  const [config, setConfig] = useState<Config>(() => load(CONFIG_KEY, parseConfig, DEFAULT_CONFIG))
  const [sender, setSender] = useState<Sender>(() => load(SENDER_KEY, parseSender, { connected: true, number: DEMO_SENDER }))
  const [log, setLog] = useState<LogEntry[]>(() => load(LOG_KEY, parseLog, []))
  const [open, setOpen] = useState<string | null>(null)
  const [toDelete, setToDelete] = useState<Recipient | null>(null)
  const [confirmDetach, setConfirmDetach] = useState(false)
  const [previewKind, setPreviewKind] = useState<Exclude<PesanKind, 'pengingat'>>('gangguan')
  const [testTo, setTestTo] = useState('')
  const [pairing, setPairing] = useState('')
  const [pairError, setPairError] = useState<string | null>(null)

  const [kind, setKind] = useState<Kind>('orang')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [addError, setAddError] = useState<string | null>(null)

  useEffect(() => save(CONFIG_KEY, config), [config])
  useEffect(() => save(SENDER_KEY, sender), [sender])
  useEffect(() => save(LOG_KEY, log), [log])

  const patch = (p: Partial<Omit<Config, 'recipients'>>) => setConfig((c) => ({ ...c, ...p }))
  const patchRecipient = (id: string, p: Parameters<typeof updateRecipient>[2]) => setConfig((c) => updateRecipient(c, id, p))
  const timeOk = validTime(config.reportTime)
  const full = config.recipients.length >= MAX_RECIPIENTS
  const selectedTest = config.recipients.find((r) => r.id === testTo) ?? config.recipients[0]

  const submitAdd = (e: React.FormEvent) => {
    e.preventDefault()
    const r = addRecipient(config, { name, kind, phone })
    if (!r.ok) return setAddError(r.error)
    setConfig(r.config)
    setName('')
    setPhone('')
    setAddError(null)
  }

  const sendTest = () => {
    if (!selectedTest || !sender.connected) return
    setLog((l) => [{ id: Date.now(), ms: Date.now(), to: selectedTest.name, kind: previewKind, ok: true }, ...l].slice(0, 20))
  }

  const connect = (e: React.FormEvent) => {
    e.preventDefault()
    const digits = pairing.replace(/\D/g, '')
    if (digits.length < 10) return setPairError('Masukkan nomor WhatsApp pengirim, misalnya 081200000001.')
    setSender({ connected: true, number: pairing.trim() })
    setPairing('')
    setPairError(null)
  }

  const lastOk = log.find((e) => e.ok)

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#1866EF] tracking-tight">Notifikasi WhatsApp</h1>
          <p className="text-sm text-slate-500 mt-1">Gangguan dikirim saat terjadi dan saat pulih. Status siaran dikirim tiap pagi. Pesan satu arah, penerima tidak bisa membalas.</p>
        </div>
        <Badge variant={sender.connected ? 'success' : 'destructive'}>{sender.connected ? 'Tersambung' : 'Terputus'}</Badge>
      </div>

      {!sender.connected && (
        <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          WhatsApp terputus. Gangguan dan laporan pagi tidak akan terkirim sampai nomor pengirim disambungkan lagi.
        </p>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="p-5 space-y-4">
          <h2 className="text-sm font-bold text-slate-900">Nomor pengirim</h2>
          {sender.connected ? (
            <>
              <p className="text-sm text-slate-700">
                Tersambung sebagai <span className="font-semibold">{sender.number}</span>
              </p>
              <Button variant="outline" size="sm" className="border-rose-200 text-rose-600 hover:bg-rose-50" onClick={() => setConfirmDetach(true)}>
                Lepas nomor
              </Button>
            </>
          ) : (
            <form onSubmit={connect} className="space-y-2">
              <p className="text-sm text-slate-600">Masukkan nomor WhatsApp yang akan mengirim notifikasi, lalu pindai kode QR dari aplikasi WhatsApp di ponsel nomor itu.</p>
              <div className="flex flex-col sm:flex-row gap-2">
                <Input aria-label="Nomor pengirim" placeholder="081200000001" inputMode="tel" value={pairing} onChange={(e) => setPairing(e.target.value)} />
                <Button type="submit">Sambungkan ulang</Button>
              </div>
              {pairError && <p className="text-xs text-rose-600">{pairError}</p>}
            </form>
          )}
          <p className="text-xs text-slate-500">
            {lastOk ? `Terakhir mengirim pukul ${formatClock(lastOk.ms)} WIB ke ${lastOk.to}.` : 'Belum ada pesan terkirim.'}
          </p>
        </Card>

        <Card className="p-5 space-y-4">
          <h2 className="text-sm font-bold text-slate-900">Aturan pengiriman</h2>
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <label htmlFor="cooldown" className="text-sm text-slate-800">
                Jeda untuk gangguan yang sama
              </label>
              <p className="text-xs text-slate-500">Gangguan yang sama tidak dikirim ulang sebelum jeda habis.</p>
            </div>
            <select id="cooldown" className={selectCls} value={config.cooldownMin} onChange={(e) => patch({ cooldownMin: Number(e.target.value) })}>
              {COOLDOWN_OPTIONS.map((m) => (
                <option key={m} value={m}>
                  {m} menit
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-sm text-slate-800">Pengingat sekali</p>
              <p className="text-xs text-slate-500">Kirim satu pengingat bila gangguan belum pulih setelah jeda. Pesan pemulihan selalu dikirim.</p>
            </div>
            <Toggle checked={config.reminder} onChange={(v) => patch({ reminder: v })} label="Pengingat sekali" />
          </div>
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-sm text-slate-800">Laporan status siaran harian</p>
              <p className="text-xs text-slate-500">Dikirim ke penerima yang laporan paginya aktif.</p>
            </div>
            <div className="flex items-center gap-2">
              <Input
                type="time"
                aria-label="Jam laporan"
                aria-invalid={!timeOk}
                className={`w-28 ${timeOk ? '' : 'border-rose-400'}`}
                value={config.reportTime}
                disabled={!config.reportEnabled}
                onChange={(e) => patch({ reportTime: e.target.value })}
              />
              <Toggle checked={config.reportEnabled} onChange={(v) => patch({ reportEnabled: v })} label="Laporan status siaran harian" />
            </div>
          </div>
          {!timeOk && config.reportEnabled && <p className="text-xs text-rose-600">Jam tidak valid. Laporan memakai jam {DEFAULT_CONFIG.reportTime} WIB sampai diperbaiki.</p>}
          <p className="text-xs text-slate-400">Semua jam memakai WIB.</p>
        </Card>
      </div>

      <Card className="p-5 space-y-4">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="text-sm font-bold text-slate-900">
            Penerima ({config.recipients.length} dari {MAX_RECIPIENTS})
          </h2>
          <p className="text-xs text-slate-500">Atur jenis gangguan yang diterima tiap penerima.</p>
        </div>

        {config.recipients.length === 0 && <p className="py-6 text-center text-sm text-slate-500">Belum ada penerima. Tambahkan nomor atau grup di bawah.</p>}

        <ul className="divide-y divide-slate-100 border-y border-slate-100">
          {config.recipients.map((r) => {
            const expanded = open === r.id
            return (
              <li key={r.id} className="py-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center shrink-0" aria-hidden>
                    {r.kind === 'grup' ? <Users className="w-4 h-4" /> : <User className="w-4 h-4" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className={`text-sm font-semibold ${r.active ? 'text-slate-900' : 'text-slate-400'}`}>{r.name}</p>
                    <p className="text-xs text-slate-500 truncate">
                      {r.kind === 'grup' ? 'Grup' : formatPhone(r.phone ?? '')} · {r.types.length} dari {ALL_JENIS.length} jenis{r.laporanPagi ? ' · laporan pagi' : ''}
                    </p>
                  </div>
                  <Toggle checked={r.active} onChange={(v) => patchRecipient(r.id, { active: v })} label={`${r.active ? 'Jeda' : 'Aktifkan'} ${r.name}`} />
                  <button
                    type="button"
                    aria-expanded={expanded}
                    aria-label={`Atur jenis gangguan ${r.name}`}
                    onClick={() => setOpen(expanded ? null : r.id)}
                    className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
                  >
                    <ChevronDown className={`w-4 h-4 transition-transform ${expanded ? 'rotate-180' : ''}`} />
                  </button>
                  <button type="button" aria-label={`Hapus ${r.name}`} onClick={() => setToDelete(r)} className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {expanded && (
                  <div className="mt-3 ml-12 rounded-lg bg-slate-50 border border-slate-200 p-4 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-slate-700">Jenis gangguan yang dikirim</p>
                      <div className="flex gap-3 text-xs">
                        <button type="button" className="text-[#1866EF] font-medium cursor-pointer" onClick={() => patchRecipient(r.id, { types: [...ALL_JENIS] })}>
                          Pilih semua
                        </button>
                        <button type="button" className="text-slate-500 font-medium cursor-pointer" onClick={() => patchRecipient(r.id, { types: [] })}>
                          Kosongkan
                        </button>
                      </div>
                    </div>
                    {KATEGORI.map((k) => (
                      <fieldset key={k} className="space-y-1.5">
                        <legend className="text-[11px] font-semibold uppercase tracking-wide text-slate-400 mb-1">{k}</legend>
                        {JENIS_GANGGUAN.filter((j) => j.kategori === k).map((j) => (
                          <label key={j.id} className="flex items-start gap-2.5 text-sm text-slate-800 cursor-pointer">
                            <input
                              type="checkbox"
                              className="mt-1 accent-[#1866EF]"
                              checked={r.types.includes(j.id)}
                              onChange={(e) => patchRecipient(r.id, { types: e.target.checked ? [...r.types, j.id] : r.types.filter((t) => t !== j.id) })}
                            />
                            <span>
                              {j.label}
                              <span className="block text-xs text-slate-500">{j.hint}</span>
                            </span>
                          </label>
                        ))}
                      </fieldset>
                    ))}
                    <label className="flex items-center gap-2.5 text-sm text-slate-800 cursor-pointer border-t border-slate-200 pt-3">
                      <input type="checkbox" className="accent-[#1866EF]" checked={r.laporanPagi} onChange={(e) => patchRecipient(r.id, { laporanPagi: e.target.checked })} />
                      Terima laporan status siaran pagi
                    </label>
                  </div>
                )}
              </li>
            )
          })}
        </ul>

        <form onSubmit={submitAdd} className="space-y-2">
          <div className="flex flex-col sm:flex-row gap-2">
            <select aria-label="Jenis penerima" className={`${selectCls} sm:w-32`} value={kind} onChange={(e) => setKind(e.target.value as Kind)}>
              <option value="orang">Orang</option>
              <option value="grup">Grup</option>
            </select>
            <Input aria-label="Nama" placeholder={kind === 'grup' ? 'Nama grup WhatsApp' : 'Nama'} value={name} onChange={(e) => setName(e.target.value)} />
            {kind === 'orang' && <Input aria-label="Nomor WhatsApp" placeholder="08123456789" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />}
            <Button type="submit" disabled={full}>
              Tambah
            </Button>
          </div>
          {full && <p className="text-xs text-slate-500">Batas {MAX_RECIPIENTS} penerima tercapai. Hapus satu penerima untuk menambah yang baru.</p>}
          {addError && (
            <p role="alert" className="text-xs text-rose-600">
              {addError}
            </p>
          )}
          {kind === 'grup' && <p className="text-xs text-slate-500">Grup harus sudah menambahkan nomor pengirim sebagai anggota agar pesan bisa masuk.</p>}
        </form>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="p-5 space-y-4">
          <h2 className="text-sm font-bold text-slate-900">Pratinjau pesan</h2>
          <div role="tablist" aria-label="Jenis pesan" className="flex gap-1.5">
            {PREVIEWS.map((p) => (
              <button
                key={p.kind}
                role="tab"
                aria-selected={previewKind === p.kind}
                onClick={() => setPreviewKind(p.kind)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium cursor-pointer border ${previewKind === p.kind ? 'bg-[#1866EF] border-[#1866EF] text-white' : 'bg-white border-slate-200 text-slate-600'}`}
              >
                {p.label}
              </button>
            ))}
          </div>
          <div className="rounded-xl bg-[#ECE5DD] p-4">
            <div className="max-w-sm rounded-lg rounded-tl-none bg-white px-3 py-2 text-sm text-slate-800 shadow-sm" style={{ whiteSpace: 'pre-line' }}>
              {sampleMessage(previewKind, config.reportTime)
                .split(/(\*[^*]+\*)/)
                .map((part, i) => (part.startsWith('*') && part.endsWith('*') && part.length > 2 ? <strong key={i}>{part.slice(1, -1)}</strong> : part))}
            </div>
          </div>
          <div className="flex flex-col sm:flex-row gap-2 sm:items-center">
            <select aria-label="Kirim tes ke" className={`${selectCls} sm:flex-1`} value={selectedTest?.id ?? ''} onChange={(e) => setTestTo(e.target.value)} disabled={config.recipients.length === 0}>
              {config.recipients.length === 0 && <option value="">Belum ada penerima</option>}
              {config.recipients.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
            <Button variant="outline" onClick={sendTest} disabled={!selectedTest || !sender.connected}>
              Kirim pesan tes
            </Button>
          </div>
          <p className="text-xs text-slate-500">Pesan tes hanya dikirim ke satu penerima yang dipilih, dengan isi contoh seperti di atas.</p>
        </Card>

        <Card className="p-5 space-y-3">
          <h2 className="text-sm font-bold text-slate-900">Riwayat pengiriman</h2>
          {log.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-500">Belum ada pesan terkirim.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {log.slice(0, 8).map((e) => (
                <li key={e.id} className="py-2 flex items-center justify-between gap-3 text-xs">
                  <div className="min-w-0">
                    <p className="text-slate-800 font-medium truncate">{e.to}</p>
                    <p className="text-slate-500">
                      {formatClock(e.ms)} WIB · {KIND_LABEL[e.kind]} (tes)
                    </p>
                  </div>
                  <Badge variant={e.ok ? 'success' : 'destructive'}>{e.ok ? 'Terkirim' : 'Gagal'}</Badge>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      {toDelete && (
        <Dialog title="Hapus penerima?" onClose={() => setToDelete(null)} confirmLabel="Hapus" onConfirm={() => { setConfig((c) => removeRecipient(c, toDelete.id)); setToDelete(null) }}>
          <span className="font-semibold">{toDelete.name}</span> tidak akan menerima notifikasi lagi. Pengaturan jenis gangguannya ikut terhapus.
        </Dialog>
      )}
      {confirmDetach && (
        <Dialog title="Lepas nomor pengirim?" onClose={() => setConfirmDetach(false)} confirmLabel="Lepas nomor" onConfirm={() => { setSender((s) => ({ ...s, connected: false })); setConfirmDetach(false) }}>
          Notifikasi gangguan dan laporan pagi berhenti terkirim sampai nomor disambungkan lagi. Gangguan yang terjadi selama itu tidak dikirim ulang.
        </Dialog>
      )}
    </div>
  )
}

const Dialog: React.FC<{ title: string; onClose: () => void; onConfirm: () => void; confirmLabel: string; children: React.ReactNode }> = ({ title, onClose, onConfirm, confirmLabel, children }) => (
  <div role="dialog" aria-modal="true" aria-label={title} className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
    <div className="bg-white rounded-xl border border-slate-200 shadow-2xl w-full max-w-sm p-6">
      <h2 className="text-base font-bold text-slate-900">{title}</h2>
      <p className="mt-2 text-sm text-slate-600">{children}</p>
      <div className="mt-5 flex justify-end gap-3">
        <Button variant="outline" size="sm" onClick={onClose}>
          Batal
        </Button>
        <Button variant="destructive" size="sm" onClick={onConfirm}>
          {confirmLabel}
        </Button>
      </div>
    </div>
  </div>
)
