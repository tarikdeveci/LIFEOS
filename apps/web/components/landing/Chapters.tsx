'use client'

import type { ReactNode } from 'react'
import { RotateCcw } from 'lucide-react'
import { motion } from 'motion/react'
import type { Language } from '@/lib/i18n'
import type { Chapter, ChapterKey, LandingCopy } from './copy'
import { CtaLink, EASE, Reveal, ScrollRise, type RiseSpec } from './primitives'
import { BodyScene } from './scenes/BodyScene'
import { DaySchedule, useLiveDay } from './scenes/DaySchedule'
import { PrioritySort } from './scenes/PrioritySort'

// Her hissin alan rengi: uygulamadaki görev, plan, beslenme ve antrenman renkleri.
// Yalnız veri, çizgi ve halka olarak; yüzey boyamaz.
const DOMAIN: Record<ChapterKey, readonly string[]> = {
  mind: ['--color-accent'],
  day: ['--color-plan'],
  body: ['--color-success', '--color-workout'],
}
const DETAIL: Record<ChapterKey, string> = {
  mind: 'text-accent',
  day: 'text-plan',
  body: 'text-success',
}
// Görsel yatık bir masadan kalkar gibi gelir; sıradaki bölüm ters yönden eğilir.
const lift = (index: number): RiseSpec => ({
  y: [120, 0],
  rotateX: [22, 0],
  rotate: [index % 2 ? 3 : -3, 0],
  scale: [0.9, 1],
})

interface ChapterRowProps {
  chapter: Chapter
  visual: ReactNode
  extra?: ReactNode
  index: number
}

function ChapterRow({ chapter, visual, extra, index }: ChapterRowProps) {
  return (
    <div className="grid items-center gap-14 py-24 md:py-32 lg:grid-cols-[minmax(0,1fr)_minmax(0,500px)] lg:gap-24">
      <Reveal>
        <div className="flex gap-1.5" aria-hidden>
          {DOMAIN[chapter.key].map((v, i) => (
            <motion.span
              key={v}
              className="h-1.5 w-8 origin-left rounded-full"
              style={{ background: `rgb(var(${v}))` }}
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.9, delay: 0.25 + i * 0.15, ease: EASE }}
            />
          ))}
        </div>
        <h3 className="font-display text-primary mt-7 text-[clamp(2.25rem,4.4vw,3.75rem)] leading-[1.05] font-semibold tracking-[-0.025em]">
          {chapter.title}
        </h3>
        <p className="text-secondary mt-6 max-w-md text-lg leading-relaxed text-pretty">
          {chapter.desc}
        </p>
        <p className={`mt-6 text-sm font-medium ${DETAIL[chapter.key]}`}>{chapter.detail}</p>
        {extra}
      </Reveal>
      <ScrollRise spec={lift(index)}>{visual}</ScrollRise>
    </div>
  )
}

interface DayExtraProps {
  copy: LandingCopy
  changed: boolean
  onReset: () => void
}

function DayExtra({ copy, changed, onReset }: DayExtraProps) {
  return (
    <div className="mt-10 max-w-md">
      <p className="text-primary text-[15px]">{copy.scene.day_try}</p>
      <div className="mt-6 flex flex-wrap items-center gap-4">
        <CtaLink label={copy.scene.day_cta} tone="quiet" />
        <button
          type="button"
          onClick={onReset}
          disabled={!changed}
          className="text-muted hover:text-primary inline-flex min-h-12 items-center gap-2 px-2 text-sm transition-[color,opacity] duration-300 disabled:opacity-0"
        >
          <RotateCcw className="size-4" aria-hidden />
          {copy.demo_reset}
        </button>
      </div>
      <p className="text-muted mt-4 text-xs">{copy.demo_note}</p>
    </div>
  )
}

interface ChaptersProps {
  copy: LandingCopy
  lang: Language
}

// Üç his: zihin, gün, beden. Her biri kendi görseliyle; aynı ekran iki yerde görünmez.
// Dil değişince LandingPage key ile yeniden kurar, örnek gün baştan başlar.
export function Chapters({ copy, lang }: ChaptersProps) {
  const day = useLiveDay(lang)
  const byKey = (key: ChapterKey) => copy.chapters.find((c) => c.key === key)
  const mind = byKey('mind')
  const today = byKey('day')
  const body = byKey('body')

  return (
    <section id="chapters" className="relative scroll-mt-20 px-6">
      <div className="mx-auto max-w-6xl">
        {mind && (
          <ChapterRow
            index={0}
            chapter={mind}
            visual={<PrioritySort s={copy.scene} lang={lang} />}
          />
        )}
        {today && (
          <ChapterRow
            index={1}
            chapter={today}
            extra={<DayExtra copy={copy} changed={day.changed} onReset={day.reset} />}
            visual={<DaySchedule state={day} />}
          />
        )}
        {body && <ChapterRow index={2} chapter={body} visual={<BodyScene s={copy.scene} />} />}
      </div>
    </section>
  )
}
