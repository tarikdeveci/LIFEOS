'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import type { Language } from '@/lib/i18n'
import { LogoMark } from './primitives'

interface LandingNavProps {
  lang: Language
  onLang: (lang: Language) => void
  languageLabel: string
  labels: { features: string; pricing: string; mobile: string; login: string; signup: string }
}

// Üstte sahneye karışır; kaydırınca ince çizgili, koyu bir şeride oturur.
export function LandingNav({ lang, onLang, languageLabel, labels }: LandingNavProps) {
  const [solid, setSolid] = useState(false)
  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <nav
      className={`fixed inset-x-0 top-0 z-50 px-6 transition-[background-color,border-color] duration-700 ${
        solid ? 'border-b border-white/[0.07] bg-[rgb(9_9_10/0.88)]' : 'border-b border-transparent'
      }`}
    >
      <div className="mx-auto flex h-[72px] max-w-6xl items-center justify-between gap-4">
        <Link href="/" className="text-primary flex min-h-11 items-center gap-2.5">
          <LogoMark title="" className="h-6 w-6" />
          <span className="text-[15px] font-semibold tracking-wide">LifeOS</span>
        </Link>
        <div className="hidden items-center gap-8 md:flex">
          {[
            ['#chapters', labels.features],
            ['#mobile', labels.mobile],
            ['#pricing', labels.pricing],
          ].map(([href, label]) => (
            <a key={href} href={href} className="text-secondary hover:text-accent inline-flex min-h-11 items-center text-sm transition-colors">
              {label}
            </a>
          ))}
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center" role="group" aria-label={languageLabel}>
            {(['tr', 'en'] as const).map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => onLang(l)}
                aria-pressed={lang === l}
                className={`min-h-11 min-w-9 text-xs font-medium tracking-[0.15em] transition-colors ${
                  lang === l ? 'text-accent' : 'text-muted hover:text-primary'
                }`}
              >
                {l.toUpperCase()}
              </button>
            ))}
          </div>
          <Link href="/login" className="text-secondary hover:text-accent hidden min-h-11 items-center text-sm sm:inline-flex">
            {labels.login}
          </Link>
          <Link
            href="/register"
            className="bg-accent text-on-accent hover:bg-accent/85 inline-flex min-h-10 items-center rounded-full px-5 text-sm font-medium transition-colors"
          >
            {labels.signup}
          </Link>
        </div>
      </div>
    </nav>
  )
}
