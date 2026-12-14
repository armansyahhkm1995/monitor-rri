import React, { createContext, useContext, useState } from 'react'
import {
  addAccount,
  DEMO_ACCOUNTS,
  findAccount,
  parseAccounts,
  removeAccount,
  setAccountActive,
  updateAccount,
  type Account,
  type AccountInput,
  type AccountResult,
} from '../lib/auth'
import { allowedPages, hasPermission, type Permission } from '../lib/izin'
import type { AppPage } from '../types'

const AUTH_STORAGE_KEY = 'monitor.auth'
const ACCOUNTS_STORAGE_KEY = 'monitor.accounts'

function readSaved(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}
function save(key: string, value: string | null) {
  try {
    if (value === null) localStorage.removeItem(key)
    else localStorage.setItem(key, value)
  } catch {
    // penyimpanan tidak tersedia: perubahan hanya berlaku sampai halaman dimuat ulang
  }
}

interface AuthContextType {
  accounts: Account[]
  /** null = belum masuk */
  account: Account | null
  accountId: string | null
  userName: string
  isAdmin: boolean
  can: (p: Permission) => boolean
  pages: AppPage[]
  /** false bila NIP/email atau kata sandi tidak cocok */
  login: (identity: string, password: string) => boolean
  logout: () => void
  /** Setiap perubahan mengembalikan pesan galat, atau null bila berhasil */
  addUser: (input: AccountInput) => string | null
  updateUser: (id: string, input: AccountInput) => string | null
  removeUser: (id: string) => string | null
  setUserActive: (id: string, active: boolean) => string | null
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [accounts, setAccounts] = useState<Account[]>(() => parseAccounts(readSaved(ACCOUNTS_STORAGE_KEY)) ?? DEMO_ACCOUNTS)
  const [accountId, setAccountId] = useState<string | null>(() => readSaved(AUTH_STORAGE_KEY))

  const account = accounts.find((a) => a.id === accountId && a.active) ?? null

  const login = (identity: string, password: string) => {
    const found = findAccount(accounts, identity, password)
    if (!found) return false
    save(AUTH_STORAGE_KEY, found.id)
    setAccountId(found.id)
    return true
  }
  const logout = () => {
    save(AUTH_STORAGE_KEY, null)
    setAccountId(null)
  }

  const apply = (r: AccountResult): string | null => {
    if (!r.ok) return r.error
    save(ACCOUNTS_STORAGE_KEY, JSON.stringify(r.accounts))
    setAccounts(r.accounts)
    return null
  }
  const actingId = account?.id ?? ''

  const value: AuthContextType = {
    accounts,
    account,
    accountId: account?.id ?? null,
    userName: account?.name ?? '',
    isAdmin: account?.role === 'admin',
    can: (p) => (account ? hasPermission(account, p) : false),
    pages: account ? allowedPages(account) : [],
    login,
    logout,
    addUser: (input) => apply(addAccount(accounts, input)),
    updateUser: (id, input) => apply(updateAccount(accounts, id, input, actingId)),
    removeUser: (id) => apply(removeAccount(accounts, id, actingId)),
    setUserActive: (id, active) => apply(setAccountActive(accounts, id, active, actingId)),
  }
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth harus dipakai di dalam AuthProvider')
  return ctx
}
