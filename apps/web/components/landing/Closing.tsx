'use client'

import Link from 'next/link'
import type { LandingCopy } from './copy'
import { CtaLink, LogoMark, MaskLine, Reveal } from './primitives'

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
    <footer className="relative overflow-hidden px-6 pt-32 md:pt-44">
      <div aria-hidden className="landing-glow pointer-events-none absolute left-1/2 top-[30%] h-[700px] w-[1100px] -translate-x-1/2 -translate-y-1/2" />
      <div className="relative mx-auto max-w-6xl text-center">
        <Reveal className="flex justify-center">
          <LogoMark title="LifeOS" className="h-14 w-14" />
        </Reveal>
        <h2 className="font-display text-primary mt-12 text-[clamp(2.8rem,7.4vw,7rem)] font-normal leading-[0.98] tracking-[-0.02em]">
          <MaskLine text={copy.closing_title} />
          <MaskLine text={copy.closing_title_soft} delay={0.2} className="text-secondary italic" />
        </h2>
        <Reveal delay={0.2}>
          <p className="text-secondary mx-auto mt-10 max-w-md text-lg">{copy.closing_desc}</p>
          <div className="mt-12 flex flex-col items-center gap-4">
            <CtaLink label={t.hero_cta_primary} />
            <p className="text-muted text-sm">{t.hero_note}</p>
          </div>
        </Reveal>
      </div>

      <div className="relative mx-auto mt-40 max-w-6xl border-t border-white/[0.08] py-10">
        <div className="text-secondary flex flex-col items-center justify-between gap-6 text-sm md:flex-row">
          <Link href="/" className="text-primary flex min-h-11 items-center gap-2.5">
            <LogoMark title="" className="h-5 w-5" />
            <span className="font-semibold tracking-wide">LifeOS</span>
          </Link>
          <div className="flex flex-wrap justify-center gap-x-6">
            {[
              ['#chapters', t.nav_features],
              ['#mobile', t.nav_mobile],
              ['#pricing', t.nav_pricing],
            ].map(([href, label]) => (
              <a key={href} href={href} className="hover:text-primary inline-flex min-h-11 items-center transition-colors">
                {label}
              </a>
            ))}
            <Link href="/login" className="hover:text-primary inline-flex min-h-11 items-center transition-colors">
              {t.nav_login}
            </Link>
            <Link href="/register" className="hover:text-primary inline-flex min-h-11 items-center transition-colors">
              {t.nav_signup}
            </Link>
          </div>
          <p className="text-muted text-xs">
            © {new Date().getFullYear()} LifeOS. {t.footer_rights}
          </p>
        </div>
        <div className="text-muted mt-6 flex flex-wrap justify-center gap-x-6 text-xs">
          {LEGAL_PATHS.map((href, i) => (
            <Link key={href} href={href} className="hover:text-secondary inline-flex min-h-11 items-center transition-colors">
              {copy.legal_links[i]}
            </Link>
          ))}
        </div>
      </div>
    </footer>
  )
}
