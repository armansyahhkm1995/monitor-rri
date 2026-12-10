import React from 'react'
import { Headphones, Square } from 'lucide-react'
import { Button } from '../ui/button'
import { useApp } from '../../context/AppContext'
import { useToast } from '../../context/ToastContext'
import { listenBlockReason } from '../../lib/listen'

export const ListenButton: React.FC<{ studioId: string; size?: 'sm' | 'default' }> = ({ studioId, size = 'sm' }) => {
  const { runtimes, listeningStudioId, startListening, stopListening } = useApp()
  const { showWarning } = useToast()
  const rt = runtimes[studioId]
  const listening = listeningStudioId === studioId
  const blocked = rt ? listenBlockReason(rt.derived) : 'Menunggu data.'

  const onClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (listening) return stopListening()
    const reason = startListening(studioId)
    if (reason) showWarning('Tidak dapat mendengar', reason)
  }

  if (listening) {
    return (
      <Button size={size} onClick={onClick} aria-pressed="true" title="Hentikan (simulasi, tanpa suara)">
        <Square className="w-3.5 h-3.5 mr-1.5 fill-current" />
        Stop
        <span className="ml-2 inline-block w-1.5 h-1.5 rounded-full bg-white animate-pulse" aria-hidden="true" />
      </Button>
    )
  }
  return (
    <Button
      variant="outline"
      size={size}
      onClick={onClick}
      disabled={!!blocked}
      title={blocked ?? 'Dengar siaran (simulasi, tanpa suara)'}
    >
      <Headphones className="w-3.5 h-3.5 mr-1.5" />
      Dengar
    </Button>
  )
}
