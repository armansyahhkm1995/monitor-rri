import React from 'react'
import { ChevronDown, Trash2, User, Users } from 'lucide-react'
import { Switch } from '../ui/switch'
import { ALL_JENIS, formatPhone, JENIS_GANGGUAN, type Kategori, type Recipient } from '../../lib/notifikasi'

const KATEGORI: Kategori[] = ['Studio', 'Transmisi', 'Perangkat']

interface RecipientRowProps {
  recipient: Recipient
  isExpanded: boolean
  onToggleExpand: () => void
  onPatch: (patch: Partial<Pick<Recipient, 'active' | 'types' | 'laporanPagi'>>) => void
  onDelete: () => void
}

export const RecipientRow: React.FC<RecipientRowProps> = ({ recipient: r, isExpanded, onToggleExpand, onPatch, onDelete }) => (
  <li className="py-3">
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
      <Switch checked={r.active} onChange={(v) => onPatch({ active: v })} label={`${r.active ? 'Jeda' : 'Aktifkan'} ${r.name}`} />
      <button
        type="button"
        aria-expanded={isExpanded}
        aria-label={`Atur jenis gangguan ${r.name}`}
        onClick={onToggleExpand}
        className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
      >
        <ChevronDown className={`w-4 h-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
      </button>
      <button type="button" aria-label={`Hapus ${r.name}`} onClick={onDelete} className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer">
        <Trash2 className="w-4 h-4" />
      </button>
    </div>

    {isExpanded && (
      <div className="mt-3 ml-12 rounded-lg bg-slate-50 border border-slate-200 p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-semibold text-slate-700">Jenis gangguan yang dikirim</p>
          <div className="flex gap-3 text-xs">
            <button type="button" className="text-[#1866EF] font-medium cursor-pointer" onClick={() => onPatch({ types: [...ALL_JENIS] })}>
              Pilih semua
            </button>
            <button type="button" className="text-slate-500 font-medium cursor-pointer" onClick={() => onPatch({ types: [] })}>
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
                  onChange={(e) => onPatch({ types: e.target.checked ? [...r.types, j.id] : r.types.filter((t) => t !== j.id) })}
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
          <input type="checkbox" className="accent-[#1866EF]" checked={r.laporanPagi} onChange={(e) => onPatch({ laporanPagi: e.target.checked })} />
          Terima laporan status siaran pagi
        </label>
      </div>
    )}
  </li>
)
