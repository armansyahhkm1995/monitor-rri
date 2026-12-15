import React, { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react'
import { addNotice, removeNotice, type Notice, type NoticeInput } from '../lib/notice'

type Shortcut = (title: string, message: string) => void

interface NoticeContextType {
  notices: Notice[]
  notify: (input: NoticeInput) => void
  success: Shortcut
  warning: Shortcut
  error: Shortcut
  info: Shortcut
  dismiss: (id: number) => void
}

const NoticeContext = createContext<NoticeContextType | undefined>(undefined)

export const NoticeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [notices, setNotices] = useState<Notice[]>([])
  const nextId = useRef(1)

  const notify = useCallback((input: NoticeInput) => {
    const id = nextId.current++
    setNotices((current) => addNotice(current, input, id))
  }, [])
  const dismiss = useCallback((id: number) => setNotices((current) => removeNotice(current, id)), [])

  const value = useMemo<NoticeContextType>(
    () => ({
      notices,
      notify,
      dismiss,
      success: (title, message) => notify({ level: 'success', title, message }),
      warning: (title, message) => notify({ level: 'warning', title, message }),
      error: (title, message) => notify({ level: 'error', title, message }),
      info: (title, message) => notify({ level: 'info', title, message }),
    }),
    [notices, notify, dismiss],
  )
  return <NoticeContext.Provider value={value}>{children}</NoticeContext.Provider>
}

export const useNotice = () => {
  const ctx = useContext(NoticeContext)
  if (!ctx) throw new Error('useNotice harus dipakai di dalam NoticeProvider')
  return ctx
}
