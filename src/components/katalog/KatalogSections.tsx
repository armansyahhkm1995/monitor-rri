import React from 'react'
import { SearchX } from 'lucide-react'
import { Badge } from '../ui/badge'
import { Button } from '../ui/button'
import { Card } from '../ui/card'
import { EmptyState } from '../common/EmptyState'
import { ErrorState } from '../common/ErrorState'
import { NoticeCard } from '../common/NoticeViewport'
import { useNotice } from '../../context/NoticeContext'
import { EMPTY_CATALOG, ERROR_CATALOG, TOAST_CATALOG } from '../../lib/katalog'

const Condition: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <p className="text-xs text-slate-500">
    <span className="font-semibold text-slate-600">Pemicu: </span>
    {children}
  </p>
)

export const ToastSection: React.FC = () => {
  const { notify } = useNotice()
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      {TOAST_CATALOG.map((t) => (
        <Card key={t.id} className="p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-semibold text-slate-500">
              {t.id} · {t.modul}
            </p>
            <Button variant="outline" size="sm" onClick={() => notify({ level: t.level, title: t.title, message: t.message })}>
              Coba tampilkan
            </Button>
          </div>
          <NoticeCard notice={t} />
          <Condition>{t.condition}</Condition>
        </Card>
      ))}
    </div>
  )
}

export const ErrorSection: React.FC = () => (
  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
    {ERROR_CATALOG.map((e) => (
      <Card key={e.code} className="p-4 space-y-2">
        <ErrorState code={e.code} compact onAction={() => {}} />
        <Condition>{e.condition}</Condition>
      </Card>
    ))}
  </div>
)

export const EmptySection: React.FC = () => (
  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
    {EMPTY_CATALOG.map((e) => (
      <Card key={e.id} className="p-4 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-semibold text-slate-500">
            {e.id} · {e.halaman}
          </p>
          <Badge variant="outline">Empty state</Badge>
        </div>
        <EmptyState compact icon={SearchX} title={e.title} description={e.description} action={e.actionLabel ? { label: e.actionLabel, onClick: () => {} } : undefined} />
        <Condition>{e.condition}</Condition>
      </Card>
    ))}
  </div>
)
