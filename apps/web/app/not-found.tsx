import Link from 'next/link'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Sayfa Bulunamadı' }

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-tint-neutral">
      <div className="mx-auto max-w-md rounded-2xl bg-surface p-8 text-center shadow-soft">
        <div className="mb-4 text-6xl font-black text-accent">404</div>
        <h1 className="mb-2 text-xl font-bold text-primary">Sayfa Bulunamadı</h1>
        <p className="mb-6 text-sm text-muted">
          Aradığınız sayfa mevcut değil veya taşınmış olabilir.
        </p>
        <Link
          href="/dashboard"
          className="inline-block rounded-lg bg-ink px-6 py-2 text-sm font-medium text-on-ink hover:bg-ink/90"
        >
          Dashboard&apos;a Dön
        </Link>
      </div>
    </div>
  )
}
