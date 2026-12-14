import React, { createContext, useContext, useState } from 'react'
import { DEMO_ACCOUNTS, findAccount } from '../lib/auth'

const AUTH_STORAGE_KEY = 'monitor.auth'

function readSavedAccountId(): string | null {
  try {
    const id = localStorage.getItem(AUTH_STORAGE_KEY)
    return DEMO_ACCOUNTS.some((a) => a.id === id) ? id : null
  } catch {
    return null
  }
}

interface AuthContextType {
  /** null = belum masuk */
  accountId: string | null
  userName: string
  /** false bila NIP/email atau kata sandi tidak cocok */
  login: (identity: string, password: string) => boolean
  logout: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [accountId, setAccountId] = useState<string | null>(readSavedAccountId)

  const login = (identity: string, password: string) => {
    const account = findAccount(DEMO_ACCOUNTS, identity, password)
    if (!account) return false
    try {
      localStorage.setItem(AUTH_STORAGE_KEY, account.id)
    } catch {
      // penyimpanan tidak tersedia: sesi hanya berlaku sampai halaman dimuat ulang
    }
    setAccountId(account.id)
    return true
  }
  const logout = () => {
    try {
      localStorage.removeItem(AUTH_STORAGE_KEY)
    } catch {
      // abaikan
    }
    setAccountId(null)
  }

  const userName = DEMO_ACCOUNTS.find((a) => a.id === accountId)?.name ?? ''
  return <AuthContext.Provider value={{ accountId, userName, login, logout }}>{children}</AuthContext.Provider>
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth harus dipakai di dalam AuthProvider')
  return ctx
}
