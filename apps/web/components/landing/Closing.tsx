'use client'

import { useRef, type RefObject } from 'react'
import Link from 'next/link'
import { motion } from 'motion/react'
import type { LandingCopy } from './copy'
import { CtaLink, LOGO_PARTS, LogoMark, useScrollRise, type RiseSpec } from './primitives'

// Dört gün bloğu dağınık durur, kaydırdıkça L'yi kurar (svg birimi, 120'lik kare).
const SCATTER: Record<(typeof LOGO_PARTS)[number]['id'], RiseSpec> = {
  plan: { x: [-58, 0], y: [-34, 0], rotate: [-22, 0] },
  workout: { x: [64, 0], y: [-14, 0], rotate: [16, 0] },
  nutrition: { x: [-46, 0], y: [26, 0], rotate: [12, 0] },
  tasks: { x: [36, 0], y: [56, 0], rotate: [-9, 0] },
}

function Block({
  part,
  target,
}: {
  part: (typeof LOGO_PARTS)[number]
  target: RefObject<HTMLDivElement | null>
}) {
  const style = useScrollRise(target, SCATTER[part.id], ['start end', 'center 0.6'])
  return (
    <motion.rect
      x="31"
      y={part.y}
      width={part.w}
      height={part.h}
      rx="5"
      fill={`url(#close-${part.id})`}
      style={style}
    />
  )
}

function AssemblingLogo({ title }: { title: string }) {
  const ref = useRef<HTMLDivElement>(null)
  return (
    <div ref={ref} className="mx-auto h-20 w-20">
      <svg
        viewBox="0 0 120 120"
        role="img"
        aria-label={title}
        className="h-full w-full overflow-visible"
      >
        <defs>
          {LOGO_PARTS.map((p) => (
            <linearGradient key={p.id} id={`close-${p.id}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={p.top} />
              <stop offset="1" stopColor={p.bottom} />
            </linearGradient>
          ))}
        </defs>
        {LOGO_PARTS.map((p) => (
          <Block key={p.id} part={p} target={ref} />
        ))}
      </svg>
    </div>
  )
}

interface ClosingProps {
  copy: LandingCopy
  t: {
    hero_cta_primary: string
    hero_note: string
    nav_login: string
    nav_signup: string
    nav_features: string
    nav_pricing: string
    nav_mobile: string
    footer_rights: string
  }
}

const LEGAL_PATHS = [
  '/iletisim',
  '/mesafeli-satis-sozlesmesi',
  '/iptal-iade-kosullari',
  '/teslimat-kosullari',
  '/gizlilik-kvkk',
]

export function Closing({ t, copy }: ClosingProps) {
  return (
    <footer className="px-6 pt-32 md:pt-44">
      <div className="mx-auto max-w-6xl text-center">
        <AssemblingLogo title="LifeOS" />
        <h2 className="font-display text-primary mx-auto mt-10 max-w-3xl text-[clamp(2.5rem,5vw,4.5rem)] leading-[1.04] font-semibold tracking-[-0.025em] text-balance">
          {copy.closing_title}
        </h2>
        <p className="text-secondary mx-auto mt-6 max-w-md text-lg">{copy.closing_desc}</p>
        <div className="mt-10 flex flex-col items-center gap-4">
          <CtaLink label={t.hero_cta_primary} />
          <p className="text-muted text-sm">{t.hero_note}</p>
        </div>
      </div>

      <div className="mx-auto mt-40 max-w-6xl border-t border-white/[0.08] py-10">
        <div className="text-secondary flex flex-col items-center justify-between gap-6 text-sm md:flex-row">
          <Link href="/" className="text-primary flex min-h-11 items-center gap-2.5">
            <LogoMark title="" className="h-5 w-5" />
            <span className="font-semibold">LifeOS</span>
          </Link>
          <div className="flex flex-wrap justify-center gap-x-6">
            {[
              ['#chapters', t.nav_features],
              ['#mobile', t.nav_mobile],
              ['#pricing', t.nav_pricing],
            ].map(([href, label]) => (
              <a
                key={href}
                href={href}
                className="hover:text-primary inline-flex min-h-11 items-center transition-colors"
              >
                {label}
              </a>
            ))}
            <Link
              href="/login"
              className="hover:text-primary inline-flex min-h-11 items-center transition-colors"
            >
              {t.nav_login}
            </Link>
            <Link
              href="/register"
              className="hover:text-primary inline-flex min-h-11 items-center transition-colors"
            >
              {t.nav_signup}
            </Link>
          </div>
          <p className="text-muted text-xs">
            © {new Date().getFullYear()} LifeOS. {t.footer_rights}
          </p>
        </div>
        <div className="text-muted mt-6 flex flex-wrap justify-center gap-x-6 text-xs">
          {LEGAL_PATHS.map((href, i) => (
            <Link
              key={href}
              href={href}
              className="hover:text-secondary inline-flex min-h-11 items-center transition-colors"
            >
              {copy.legal_links[i]}
            </Link>
          ))}
        </div>
      </div>
    </footer>
  )
}
