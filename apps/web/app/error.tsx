'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  const router = useRouter()

  useEffect(() => {
    console.error('Global error:', error)
  }, [error])

  return (
    <html lang="tr">
      <body className="flex min-h-screen items-center justify-center bg-tint-neutral font-sans">
        <div className="mx-auto max-w-md rounded-2xl bg-surface p-8 text-center shadow-soft">
          <div className="mb-4 text-5xl">⚠️</div>
          <h1 className="mb-2 text-xl font-bold text-primary">Bir şeyler ters gitti</h1>
          <p className="mb-6 text-sm text-muted">
            {error.message || 'Beklenmeyen bir hata oluştu. Lütfen tekrar deneyin.'}
          </p>
          <div className="flex gap-3 justify-center">
            <button
              onClick={reset}
              className="rounded-lg min-h-11 bg-ink px-4 py-2 text-sm font-medium text-on-ink hover:bg-ink/90"
            >
              Tekrar Dene
            </button>
            <button
              onClick={() => router.push('/dashboard')}
              className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-secondary hover:bg-tint-neutral"
            >
              Dashboard&apos;a Dön
            </button>
          </div>
        </div>
      </body>
    </html>
  )
}
