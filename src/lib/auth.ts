// Login prototype: hanya tampilan, tanpa backend. Akun demo disimpan terbuka di kode, jadi JANGAN dipakai sebagai pengamanan sungguhan.
export interface Account {
  id: string
  name: string
  email: string
  nip: string
  password: string
  active: boolean
}

export const DEMO_ACCOUNTS: Account[] = [
  { id: 'u1', name: 'Cameron Newton', email: 'admin123@rri.co.id', nip: '198001012005011001', password: 'admin123', active: true },
  { id: 'u2', name: 'Dewi Lestari', email: 'dewi.lestari@rri.co.id', nip: '198505152010012002', password: 'admin123', active: true },
]

export function findAccount(accounts: Account[], identity: string, password: string): Account | null {
  const id = identity.trim().toLowerCase()
  if (!id || !password) return null
  return accounts.find((a) => a.active && (a.email.toLowerCase() === id || a.nip === id) && a.password === password) ?? null
}
