import Image from 'next/image'
import Link from 'next/link'

import { company } from '@/lib/company'
import type { Language } from '@/lib/i18n'

interface LegalShellProps {
  /** Kök <html> Türkçe; İngilizce sayfalar dilini burada bildirir. */
  lang?: Language
  links: { href: string; label: string }[]
  homeLabel: string
  linksTitle: string
  rights: string
  children: React.ReactNode
}

/** Yasal sayfaların ortak iskeleti: Türkçe (legal)/layout.tsx, İngilizce en/layout.tsx. */
export function LegalShell({ lang, links, homeLabel, linksTitle, rights, children }: LegalShellProps) {
  return (
    <div lang={lang} className="min-h-screen bg-background font-sans text-primary">
      {/* Nav */}
      <nav className="sticky top-0 z-50 border-b border-border bg-background backdrop-blur-xl">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <Link href="/" className="flex items-center gap-2.5">
            <Image src="/logo.png" alt="LifeOS" width={32} height={32} className="rounded-xl" />
            <span className="text-lg font-extrabold tracking-tight">
              Life<span className="bg-tint-plan text-accent">OS</span>
            </span>
          </Link>
          <Link href="/" className="text-sm text-secondary transition hover:text-primary">
            ← {homeLabel}
          </Link>
        </div>
      </nav>

      {/* Content */}
      <main className="mx-auto max-w-3xl px-6 py-16">
        {children}

        {/* Cross links */}
        <div className="mt-16 border-t border-border pt-8">
          <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-muted">
            {linksTitle}
          </p>
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            {links.map((l) => (
              <Link key={l.href} href={l.href} className="text-sm text-muted transition hover:text-accent">
                {l.label}
              </Link>
            ))}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border py-8">
        <div className="mx-auto max-w-3xl px-6 text-center">
          <p className="text-xs text-muted">
            © {new Date().getFullYear()} {rights}
          </p>
        </div>
      </footer>
    </div>
  )
}

interface LegalHeaderProps {
  title: string
  subtitle?: string
  updatedLabel?: string
}

export function LegalHeader({ title, subtitle, updatedLabel = 'Son güncelleme' }: LegalHeaderProps) {
  return (
    <header className="mb-10">
      <h1 className="text-3xl font-black tracking-tight md:text-4xl">{title}</h1>
      {subtitle && <p className="mt-3 text-muted">{subtitle}</p>}
      <p className="mt-4 text-xs text-muted">{updatedLabel}: {company.lastUpdated}</p>
    </header>
  )
}

export function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mb-8">
      <h2 className="mb-3 text-lg font-bold text-primary">{title}</h2>
      <div className="space-y-3 text-sm leading-relaxed text-secondary">{children}</div>
    </section>
  )
}

/** Etiket ve değer tablosu; boş değerli satır gizlenir. */
export function DetailList({ rows }: { rows: { label: string; value: string }[] }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-tint-neutral">
      <dl className="divide-y divide-white/[0.06]">
        {rows.filter((r) => r.value.trim().length > 0).map((r) => (
          <div key={r.label} className="flex flex-col gap-1 px-5 py-4 sm:flex-row sm:items-center sm:gap-6">
            <dt className="w-48 shrink-0 text-sm font-semibold text-muted">{r.label}</dt>
            <dd className="text-sm">
              <Field value={r.value} />
            </dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

/** Placeholder alanları görsel olarak işaretler (DOLDUR ile başlayanlar sarı vurgulu). */
export function Field({ value }: { value: string }) {
  const isPlaceholder = value.startsWith('DOLDUR')
  return (
    <span className={isPlaceholder ? 'rounded bg-tint-warning/15 px-1.5 py-0.5 font-semibold text-warning' : 'text-primary'}>
      {value}
    </span>
  )
}
