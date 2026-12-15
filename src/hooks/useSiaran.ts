import { useCallback, useEffect, useEffectEvent, useRef, useState } from 'react'
import { useNotice } from '../context/NoticeContext'
import { streamUrlFor } from '../lib/siaran'

/** Satu pemutar untuk seluruh halaman: memutar siaran lain otomatis menghentikan yang sedang berjalan. */
export function useSiaran() {
  const { error } = useNotice()
  const [playingId, setPlayingId] = useState<string | null>(null)
  const audioRef = useRef<HTMLAudioElement | null>(null)

  const halt = useCallback(() => {
    const audio = audioRef.current
    if (audio) {
      audio.pause()
      audio.removeAttribute('src')
      audio.load()
    }
    setPlayingId(null)
  }, [])

  const fail = useCallback(() => {
    halt()
    error('Siaran tidak dapat diputar', 'Periksa koneksi internet Anda lalu coba lagi.')
  }, [halt, error])
  const onAudioError = useEffectEvent(() => fail())

  // Pemutar dibuat sekali, dan berhenti saat halaman Studio ditutup
  useEffect(() => {
    const audio = new Audio()
    const handleError = () => {
      if (audio.getAttribute('src')) onAudioError()
    }
    audio.addEventListener('error', handleError)
    audioRef.current = audio
    return () => {
      audio.removeEventListener('error', handleError)
      audio.pause()
      audioRef.current = null
    }
  }, [])

  const toggle = useCallback(
    (roomId: string) => {
      const audio = audioRef.current
      if (!audio) return
      if (playingId === roomId) return halt()
      const url = streamUrlFor(roomId)
      if (!url) return
      audio.src = url
      setPlayingId(roomId)
      audio.play().catch((e: unknown) => {
        // Beralih cepat ke siaran lain membatalkan permintaan putar sebelumnya; itu bukan kegagalan
        if (!(e instanceof DOMException && e.name === 'AbortError')) fail()
      })
    },
    [playingId, halt, fail],
  )

  return { playingId, toggle }
}
