'use client'

import Image from 'next/image'
import Link from 'next/link'
import type { Language } from '@/lib/i18n'
import { DayClock } from './DayClock'

interface LandingNavProps {
  lang: Language
  onLang: (l: Language) => void
  languageLabel: string
  labels: { features: string; pricing: string; mobile: string; login: string; signup: string }
}

export function LandingNav({ lang, onLang, languageLabel, labels }: LandingNavProps) {
  return (
    // Yüzen sıvı cam kapsül: sayfa altından akarken kenarı kırılır (DESIGN.md, Tanıtım sayfası).
    <nav className="fixed inset-x-0 top-3 z-50 px-3 md:top-4">
      <div className="landing-glass landing-glass-liquid mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 rounded-[28px] bg-[rgb(6_9_20/0.35)] py-1.5 pr-1.5 pl-4">
        <div className="flex items-center gap-4">
          <Link href="/" className="flex min-h-11 items-center gap-2">
            <Image src="/logo.png" alt="" width={32} height={32} className="rounded-lg" priority />
            <span className="text-primary text-base font-bold">LifeOS</span>
          </Link>
          <DayClock />
        </div>
        <div className="hidden items-center gap-2 md:flex">
          {[
            ['#features', labels.features],
            ['#mobile', labels.mobile],
            ['#pricing', labels.pricing],
          ].map(([href, label]) => (
            <a
              key={href}
              href={href}
              className="text-secondary hover:text-primary inline-flex min-h-11 items-center rounded-full px-3 text-sm transition-colors"
            >
              {label}
            </a>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <div className="flex rounded-full p-0.5 ring-1 ring-white/10" role="group" aria-label={languageLabel}>
            {(['en', 'tr'] as const).map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => onLang(l)}
                aria-pressed={lang === l}
                className={
                  'min-h-11 min-w-11 rounded-full text-xs font-semibold tracking-wide ' +
                  (lang === l ? 'bg-white/10 text-primary' : 'text-muted hover:text-primary')
                }
              >
                {l.toUpperCase()}
              </button>
            ))}
          </div>
          <Link href="/login" className="text-secondary hidden min-h-11 items-center px-2 text-sm sm:inline-flex">
            {labels.login}
          </Link>
          <Link
            href="/register"
            className="bg-ink text-on-ink inline-flex min-h-11 items-center rounded-full px-4 text-sm font-semibold transition-colors hover:bg-white"
          >
            {labels.signup}
          </Link>
        </div>
      </div>
    </nav>
  )
}
