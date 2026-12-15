import React from 'react'
import { Button } from '../ui/button'

interface EmptyStateProps {
  icon: React.ElementType
  title: string
  description: string
  action?: { label: string; onClick: () => void }
  /** Padding kecil untuk di dalam kartu atau tabel */
  compact?: boolean
}

export const EmptyState: React.FC<EmptyStateProps> = ({ icon: Icon, title, description, action, compact = false }) => (
  <div className={`flex flex-col items-center text-center ${compact ? 'py-8' : 'py-16'}`}>
    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
      <Icon className="h-6 w-6" aria-hidden />
    </div>
    <p className="mt-3 text-sm font-semibold text-slate-700">{title}</p>
    <p className="mt-1 max-w-sm text-xs text-slate-500">{description}</p>
    {action && (
      <Button variant="outline" size="sm" className="mt-4" onClick={action.onClick}>
        {action.label}
      </Button>
    )}
  </div>
)
