import React from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '../ui/button'

export const Pagination: React.FC<{ page: number; pages: number; onChange: (p: number) => void }> = ({ page, pages, onChange }) => (
  <div className="flex items-center justify-end gap-2 pt-3 text-xs text-slate-500">
    <span>
      Halaman {page} dari {pages}
    </span>
    <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => onChange(page - 1)} aria-label="Halaman sebelumnya">
      <ChevronLeft className="w-3.5 h-3.5" />
    </Button>
    <Button variant="outline" size="sm" disabled={page >= pages} onClick={() => onChange(page + 1)} aria-label="Halaman berikutnya">
      <ChevronRight className="w-3.5 h-3.5" />
    </Button>
  </div>
)
