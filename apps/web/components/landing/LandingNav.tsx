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
    <nav className="border-border bg-background fixed inset-x-0 top-0 z-50 border-b">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-3 md:px-6">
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
              className="text-secondary hover:bg-tint-neutral inline-flex min-h-11 items-center rounded-lg px-3 text-sm"
            >
              {label}
            </a>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <div className="border-border flex rounded-xl border p-0.5" role="group" aria-label={languageLabel}>
            {(['en', 'tr'] as const).map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => onLang(l)}
                aria-pressed={lang === l}
                className={
                  'min-h-11 min-w-11 rounded-lg text-sm font-semibold ' +
                  (lang === l ? 'bg-tint-neutral text-primary' : 'text-muted hover:text-primary')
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
            className="bg-ink text-on-ink hover:bg-ink/90 inline-flex min-h-11 items-center rounded-xl px-3 text-sm font-semibold"
          >
            {labels.signup}
          </Link>
        </div>
      </div>
    </nav>
  )
}
