'use client'

import { useId, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { CtaLink, EASE, ScrollRise } from './primitives'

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
  title: string
  subtitle: string
  note: string
  plans: Plan[]
}

export function Pricing({ title, subtitle, note, plans }: PricingProps) {
  return (
    <section id="pricing" className="scroll-mt-20 px-6 py-32 md:py-44">
      <div className="mx-auto max-w-6xl">
        <h2 className="font-display text-primary max-w-3xl text-[clamp(2.25rem,4.4vw,3.75rem)] leading-[1.05] font-semibold tracking-[-0.025em] text-balance">
          {title}
        </h2>
        <p className="text-secondary mt-6 max-w-xl text-lg leading-relaxed">{subtitle}</p>

        <div className="mt-20 grid border-y border-white/10 md:grid-cols-3">
          {/* Sütunlar soldan sağa sırayla kalkar. */}
          {plans.map((p, i) => (
            <ScrollRise
              key={p.name}
              spec={{ y: [70 + i * 45, 0] }}
              className={`flex flex-col py-10 md:px-10 ${i > 0 ? 'border-t border-white/10 md:border-t-0 md:border-l' : ''} ${p.highlight ? 'md:bg-white/[0.025]' : ''}`}
            >
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="text-primary text-lg font-semibold">{p.name}</h3>
                {p.badge ? <span className="text-accent text-sm font-medium">{p.badge}</span> : null}
              </div>
              <p className="mt-10 flex items-baseline gap-2">
                <span className={`font-display ${p.highlight ? 'text-accent' : 'text-primary'} text-5xl font-semibold tracking-[-0.025em]`}>
                  {p.price}
                </span>
                <span className="text-muted text-sm">{p.period}</span>
              </p>
              <ul className="text-secondary mt-10 flex-1 space-y-4 text-[15px]">
                {p.features.map((f) => (
                  <li key={f} className="flex gap-3">
                    <span
                      aria-hidden
                      className="mt-[0.7em] h-px w-3 shrink-0 bg-accent"
                    />
                    {f}
                  </li>
                ))}
              </ul>
              <CtaLink
                label={p.cta}
                href={p.href}
                tone={p.highlight ? 'solid' : 'quiet'}
                className="mt-12 w-full"
              />
            </ScrollRise>
          ))}
        </div>
        <p className="text-muted mt-8 text-sm">{note}</p>
      </div>
    </section>
  )
}

interface FaqProps {
  title: string
  items: { q: string; a: string }[]
}

export function Faq({ title, items }: FaqProps) {
  const [open, setOpen] = useState<number | null>(0)
  const base = useId()
  return (
    <section className="px-6 pb-32 md:pb-44">
      <div className="mx-auto grid max-w-6xl gap-12 md:grid-cols-[1fr_1.4fr] md:gap-24">
        <h2 className="font-display text-primary text-[clamp(2rem,3.6vw,3rem)] leading-[1.08] font-semibold tracking-[-0.025em] text-balance">
          {title}
        </h2>
        <div className="border-t border-white/10">
          {items.map((item, i) => {
            const isOpen = open === i
            const id = `${base}-${i}`
            return (
              <div key={item.q} className="border-b border-white/10">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={id}
                  onClick={() => setOpen(isOpen ? null : i)}
                  className={`${isOpen ? 'text-accent' : 'text-primary hover:text-accent'} flex min-h-16 w-full items-center justify-between gap-6 py-6 text-left text-lg transition-colors`}
                >
                  {item.q}
                  <span aria-hidden className="relative h-3 w-3 shrink-0">
                    <span className="absolute top-1/2 left-0 h-px w-3 bg-current" />
                    <span
                      className={`absolute top-0 left-1/2 h-3 w-px bg-current transition-transform duration-500 ${isOpen ? 'scale-y-0' : ''}`}
                    />
                  </span>
                </button>
                <AnimatePresence initial={false}>
                  {isOpen ? (
                    <motion.div
                      id={id}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.6, ease: EASE }}
                      className="overflow-hidden"
                    >
                      <p className="text-secondary max-w-xl pb-8 leading-relaxed">{item.a}</p>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
