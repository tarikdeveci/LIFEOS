'use client'

import Image from 'next/image'
import Link from 'next/link'
import type { LandingCopy } from './copy'
import { Figure } from './Figure'
import { Reveal, SectionHeading } from './primitives'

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
    <>
      <section className="mx-auto max-w-4xl px-6 py-20 text-center">
        <SectionHeading
          eyebrow={copy.closing_eyebrow}
          title={copy.closing_title}
          desc={copy.closing_desc}
          align="center"
        />
        <Reveal className="mx-auto mt-8 max-w-md text-left">
          <Figure label="Fig. 6" caption={copy.closing_caption}>
            <p className="flex items-center gap-3 text-sm">
              <span aria-hidden className="border-border h-4 w-4 rounded border" />
              {copy.closing_task}
            </p>
          </Figure>
        </Reveal>
        <Link
          href="/register"
          className="bg-ink text-on-ink hover:bg-ink/90 mt-8 inline-flex min-h-11 items-center justify-center rounded-xl px-6 py-3 text-base font-semibold"
        >
          {t.hero_cta_primary}
        </Link>
        <p className="text-muted mt-4 text-sm">{t.hero_note}</p>
      </section>
      <footer className="border-border border-t py-10">
        <div className="mx-auto max-w-7xl px-6">
          <div className="flex flex-wrap items-center justify-between gap-5">
            <Link href="/" className="flex min-h-11 items-center gap-2">
              <Image src="/logo.png" alt="" width={28} height={28} className="rounded-lg" />
              <span className="text-sm font-bold">LifeOS</span>
            </Link>
            <div className="text-secondary flex flex-wrap gap-x-5 text-sm">
              <Link href="/login" className="inline-flex min-h-11 items-center">
                {t.nav_login}
              </Link>
              <Link href="/register" className="inline-flex min-h-11 items-center">
                {t.nav_signup}
              </Link>
              <a href="#features" className="inline-flex min-h-11 items-center">
                {t.nav_features}
              </a>
              <a href="#pricing" className="inline-flex min-h-11 items-center">
                {t.nav_pricing}
              </a>
              <a href="#mobile" className="inline-flex min-h-11 items-center">
                {t.nav_mobile}
              </a>
            </div>
            <p className="text-muted text-xs">
              © {new Date().getFullYear()} LifeOS. {t.footer_rights}
            </p>
          </div>
          <div className="border-border text-secondary mt-6 flex flex-wrap justify-center gap-x-5 border-t pt-5 text-sm">
            {LEGAL_PATHS.map((href, i) => (
              <Link key={href} href={href} className="inline-flex min-h-11 items-center">
                {copy.legal_links[i]}
              </Link>
            ))}
          </div>
          <p className="text-muted mt-4 text-center text-xs">
            Detay İnovasyon Çevre Eğitim ve Danışmanlık Hizmetleri Ltd. Şti.
          </p>
        </div>
      </footer>
    </>
  )
}
