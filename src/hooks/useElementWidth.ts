import { useEffect, useRef, useState } from 'react'

/** Lebar elemen dalam piksel (dipantau lewat ResizeObserver), supaya grafik digambar sesuai ukuran sebenarnya. */
export function useElementWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [width, setWidth] = useState(0)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new ResizeObserver(() => setWidth(el.clientWidth))
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  return { ref, width }
}
