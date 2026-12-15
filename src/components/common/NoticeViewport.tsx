import React, { useEffect } from 'react'
import { CircleCheck, Info, OctagonAlert, TriangleAlert, X } from 'lucide-react'
import { useNotice } from '../../context/NoticeContext'
import type { Notice, NoticeLevel } from '../../lib/notice'

const NOTICE_STYLE: Record<NoticeLevel, { icon: React.ElementType; box: string; iconColor: string; title: string }> = {
  success: { icon: CircleCheck, box: 'bg-emerald-50 border-emerald-200', iconColor: 'text-emerald-600', title: 'text-emerald-800' },
  warning: { icon: TriangleAlert, box: 'bg-amber-50 border-amber-200', iconColor: 'text-amber-600', title: 'text-amber-800' },
  error: { icon: OctagonAlert, box: 'bg-rose-50 border-rose-200', iconColor: 'text-rose-600', title: 'text-rose-800' },
  info: { icon: Info, box: 'bg-blue-50 border-blue-200', iconColor: 'text-blue-600', title: 'text-blue-800' },
}

/** Satu kartu notifikasi. Dipakai juga oleh halaman Katalog sebagai pratinjau (tanpa `onClose` timer). */
export const NoticeCard: React.FC<{ notice: Omit<Notice, 'id' | 'durationMs'>; onClose?: () => void }> = ({ notice, onClose }) => {
  const s = NOTICE_STYLE[notice.level]
  const Icon = s.icon
  return (
    <div role={notice.level === 'error' ? 'alert' : 'status'} className={`flex items-start gap-3 rounded-xl border p-3.5 shadow-lg ${s.box}`}>
      <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${s.iconColor}`} aria-hidden />
      <div className="min-w-0 flex-1">
        <p className={`text-xs font-bold ${s.title}`}>{notice.title}</p>
        <p className="mt-0.5 text-xs leading-relaxed text-slate-700 break-words">{notice.message}</p>
      </div>
      {onClose && (
        <button onClick={onClose} aria-label="Tutup notifikasi" className="shrink-0 rounded-md p-1 text-slate-400 hover:bg-black/5 hover:text-slate-600 cursor-pointer">
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  )
}

const NoticeItem: React.FC<{ notice: Notice; onClose: (id: number) => void }> = ({ notice, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(() => onClose(notice.id), notice.durationMs)
    return () => clearTimeout(timer)
  }, [notice.id, notice.durationMs, onClose])
  return <NoticeCard notice={notice} onClose={() => onClose(notice.id)} />
}

/** Notifikasi hasil tindakan, di kanan bawah. Alarm perangkat memakai Toaster terpisah di kanan atas. */
export const NoticeViewport: React.FC = () => {
  const { notices, dismiss } = useNotice()
  if (notices.length === 0) return null
  return (
    <div className="fixed bottom-4 right-4 z-[60] flex w-[min(92vw,380px)] flex-col gap-2">
      {notices.map((n) => (
        <NoticeItem key={n.id} notice={n} onClose={dismiss} />
      ))}
    </div>
  )
}
