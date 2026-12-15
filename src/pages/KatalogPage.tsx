import React, { useState } from 'react'
import { Button } from '../components/ui/button'
import { EmptySection, ErrorSection, ToastSection } from '../components/katalog/KatalogSections'
import { EMPTY_CATALOG, ERROR_CATALOG, TOAST_CATALOG } from '../lib/katalog'

type Section = 'toast' | 'error' | 'empty'

const SECTIONS: { id: Section; label: string; count: number }[] = [
  { id: 'toast', label: 'Toast', count: TOAST_CATALOG.length },
  { id: 'error', label: 'Halaman error', count: ERROR_CATALOG.length },
  { id: 'empty', label: 'Empty state', count: EMPTY_CATALOG.length },
]

export const KatalogPage: React.FC = () => {
  const [section, setSection] = useState<Section>('toast')
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-[#1866EF] tracking-tight">Katalog Status UI</h1>
        <p className="text-sm text-slate-500 mt-1">
          Daftar notifikasi (success, warning, error, info), halaman error, dan empty state beserta pemicunya. Dipakai sebagai acuan tim backend untuk kode respons dan pesan.
        </p>
      </div>
      <div role="tablist" aria-label="Jenis status" className="flex flex-wrap gap-2">
        {SECTIONS.map((s) => (
          <Button key={s.id} role="tab" aria-selected={section === s.id} variant={section === s.id ? 'default' : 'outline'} size="sm" onClick={() => setSection(s.id)}>
            {s.label} ({s.count})
          </Button>
        ))}
      </div>
      {section === 'toast' && <ToastSection />}
      {section === 'error' && <ErrorSection />}
      {section === 'empty' && <EmptySection />}
    </div>
  )
}
