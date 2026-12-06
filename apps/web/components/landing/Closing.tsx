'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { motion, useInView, useReducedMotion } from 'motion/react'
import type { LandingCopy } from './copy'
import { Figure } from './Figure'
import { LOGO_PARTS, SectionHeading } from './primitives'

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
  const ref = useRef<HTMLDivElement>(null)
  const seen = useInView(ref, { once: true, amount: 0.5 })
  const reduce = useReducedMotion()
  const [ticked, setTicked] = useState(false)

  // Son blok yere oturduktan sonra yarının görevi kendiliğinden işaretlenir.
  useEffect(() => {
    if (!seen) return
    const id = setTimeout(() => setTicked(true), reduce ? 0 : 1500)
    return () => clearTimeout(id)
  }, [seen, reduce])

  return (
    <>
      <section className="mx-auto max-w-4xl px-6 pt-28 pb-20 text-center">
        <div ref={ref}>
          <LogoDrop seen={seen} title={copy.hero_scene_alt} />
        </div>
        <SectionHeading
          eyebrow={copy.closing_eyebrow}
          title={copy.closing_title}
          desc={copy.closing_desc}
          align="center"
        />
        <div className="mx-auto mt-8 max-w-md text-left">
          <Figure label="Fig. 6" caption={copy.closing_caption}>
            <p className="flex items-center gap-3 text-sm">
              <motion.span
                aria-hidden
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors duration-300 ${
                  ticked ? 'bg-success border-success' : 'border-border'
                }`}
                initial={false}
                animate={{ scale: ticked ? [1, 1.25, 1] : 1 }}
                transition={{ duration: 0.35 }}
              >
                <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 text-white">
                  <motion.path
                    d="M3.5 8.5l3 3 6-7"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={false}
                    animate={{ pathLength: ticked ? 1 : 0 }}
                    transition={{ delay: 0.1, duration: 0.35 }}
                  />
                </svg>
              </motion.span>
              {copy.closing_task}
            </p>
          </Figure>
        </div>
        <Link
          href="/register"
          className="bg-ink text-on-ink hover:bg-ink/90 mt-8 inline-flex min-h-11 items-center justify-center rounded-xl px-6 py-3 text-base font-semibold transition-transform hover:-translate-y-0.5"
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

interface LogoDropProps {
  seen: boolean
  title: string
}

// Hero'daki L kilidinin küçük yankısı: dört blok yukarıdan düşer, alttan üste yığılır.
function LogoDrop({ seen, title }: LogoDropProps) {
  // Yığılma sırası: görevler tabanı kurar, plan en üste oturur.
  const order = [...LOGO_PARTS].reverse()
  return (
    <div role="img" aria-label={title} className="relative mx-auto mb-10 h-32 w-32 md:h-40 md:w-40">
      {order.map((p, i) => (
        <motion.span
          key={p.id}
          className="absolute rounded-[12%]"
          style={{
            left: `${(31 / 120) * 100}%`,
            top: `${(p.y / 120) * 100}%`,
            width: `${(p.w / 120) * 100}%`,
            height: `${(p.h / 120) * 100}%`,
            background: `linear-gradient(${p.top}, ${p.bottom})`,
          }}
          initial={false}
          animate={seen ? { y: 0, rotate: 0, opacity: 1 } : { y: -260, rotate: i % 2 ? 14 : -10, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 320, damping: 14, mass: 0.9, delay: 0.15 + i * 0.16 }}
        />
      ))}
    </div>
  )
}
