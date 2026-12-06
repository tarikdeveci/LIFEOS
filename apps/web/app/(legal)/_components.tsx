import { company } from '@/lib/company'

export function LegalHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <header className="mb-10">
      <h1 className="text-3xl font-black tracking-tight md:text-4xl">{title}</h1>
      {subtitle && <p className="mt-3 text-muted">{subtitle}</p>}
      <p className="mt-4 text-xs text-muted">Son güncelleme: {company.lastUpdated}</p>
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

/** Placeholder alanları görsel olarak işaretler (DOLDUR ile başlayanlar sarı vurgulu). */
export function Field({ value }: { value: string }) {
  const isPlaceholder = value.startsWith('DOLDUR')
  return (
    <span className={isPlaceholder ? 'rounded bg-tint-warning/15 px-1.5 py-0.5 font-semibold text-warning' : 'text-primary'}>
      {value}
    </span>
  )
}
