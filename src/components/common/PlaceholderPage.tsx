import React from 'react'

export const PlaceholderPage: React.FC<{ title: string }> = ({ title }) => (
  <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
    {title} — halaman ini belum dibangun.
  </div>
)
