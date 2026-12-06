'use client'

import { useId, useState } from 'react'
import Link from 'next/link'
import { Reveal, SectionHeading } from './primitives'

export interface Plan {
  name: string
  price: string
  period: string
  highlight: boolean
  badge: string | null
  features: string[]
  cta: string
  href: string
}

interface PricingProps {
  eyebrow: string
  title: string
  subtitle: string
  note: string
  plans: Plan[]
}

export function Pricing({ eyebrow, title, subtitle, note, plans }: PricingProps) {
  return (
    <section id="pricing" className="mx-auto max-w-5xl scroll-mt-24 px-6 py-20">
      <SectionHeading eyebrow={eyebrow} title={title} desc={subtitle} align="center" />
      <p className="text-secondary mx-auto mt-5 max-w-2xl text-center text-sm leading-relaxed">{note}</p>
      <div className="mt-12 grid gap-5 md:grid-cols-3">
        {plans.map((plan) => (
          <Reveal key={plan.name}>
            <div
              className={
                'bg-surface flex h-full flex-col rounded-2xl border p-6 ' +
                (plan.highlight ? 'border-primary' : 'border-border')
              }
            >
              <div className="mb-4 min-h-6">
                {plan.badge && (
                  <span className="bg-tint-neutral text-primary rounded-full px-3 py-1 text-xs font-semibold">
                    {plan.badge}
                  </span>
                )}
              </div>
              <h3 className="text-base font-semibold">{plan.name}</h3>
              <p className="my-5 flex flex-wrap items-baseline gap-2">
                <span className="text-4xl font-bold">{plan.price}</span>
                <span className="text-muted text-sm">{plan.period}</span>
              </p>
              <ul className="mb-7 flex-1 space-y-3">
                {plan.features.map((f) => (
                  <li key={f} className="text-secondary flex gap-2 text-sm">
                    <span aria-hidden className="text-muted">
                      ✓
                    </span>
                    {f}
                  </li>
                ))}
              </ul>
              <Link
                href={plan.href}
                className={
                  'inline-flex min-h-11 items-center justify-center rounded-xl px-4 py-3 text-center text-sm font-semibold ' +
                  (plan.href === '/register'
                    ? 'bg-ink text-on-ink hover:bg-ink/90'
                    : 'border-border bg-tint-neutral text-primary border')
                }
              >
                {plan.cta}
              </Link>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

interface FaqProps {
  eyebrow: string
  title: string
  items: { q: string; a: string }[]
}

export function Faq({ eyebrow, title, items }: FaqProps) {
  const [open, setOpen] = useState<number | null>(null)
  const id = useId()
  return (
    <section className="mx-auto max-w-3xl px-6 py-20">
      <SectionHeading eyebrow={eyebrow} title={title} align="center" />
      <div className="divide-border border-border mt-10 divide-y border-y">
        {items.map(({ q, a }, i) => (
          <div key={q}>
            <h3>
              <button
                type="button"
                id={id + '-q-' + i}
                onClick={() => setOpen(open === i ? null : i)}
                aria-expanded={open === i}
                aria-controls={id + '-a-' + i}
                className="flex min-h-11 w-full items-center justify-between gap-4 py-5 text-left text-sm font-semibold md:text-base"
              >
                {q}
                <span aria-hidden className="text-muted text-xl">
                  {open === i ? '−' : '+'}
                </span>
              </button>
            </h3>
            <div id={id + '-a-' + i} role="region" aria-labelledby={id + '-q-' + i} hidden={open !== i}>
              <p className="text-secondary pb-5 text-sm leading-relaxed">{a}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
