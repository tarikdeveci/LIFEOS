'use client'

import { useEffect } from 'react'

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error('Dashboard error:', error)
  }, [error])

  return (
    <div className="flex min-h-[400px] items-center justify-center">
      <div className="mx-auto max-w-sm rounded-2xl bg-surface p-6 text-center shadow-sm border border-border">
        <div className="mb-3 text-4xl">⚠️</div>
        <h2 className="mb-1 text-base font-semibold text-primary">Bir hata oluştu</h2>
        <p className="mb-4 text-sm text-muted">
          {error.message || 'İçerik yüklenirken bir sorun oluştu.'}
        </p>
        <button
          onClick={reset}
          className="rounded-lg min-h-11 bg-ink px-4 py-2 text-sm font-medium text-on-ink hover:bg-ink/90"
        >
          Tekrar Dene
        </button>
      </div>
    </div>
  )
}
