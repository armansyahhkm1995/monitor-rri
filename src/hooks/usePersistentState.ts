import { useEffect, useEffectEvent, useState, type Dispatch, type SetStateAction } from 'react'
import { loadStored, saveStored } from '../lib/penyimpanan'

/** State yang dipulihkan dari penyimpanan peramban dan disimpan tiap berubah. `onSaveError` dipanggil bila gagal menyimpan. */
export function usePersistentState<T>(key: string, parse: (raw: string | null) => T | null, fallback: T, onSaveError?: () => void): [T, Dispatch<SetStateAction<T>>] {
  const [value, setValue] = useState<T>(() => loadStored(key, parse, fallback))
  const reportError = useEffectEvent(() => onSaveError?.())
  useEffect(() => {
    if (!saveStored(key, value)) reportError()
  }, [key, value])
  return [value, setValue]
}
