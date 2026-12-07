'use client'

import { useEffect, useRef, useState } from 'react'
import { motion, useInView, useScroll, useTransform, type MotionValue } from 'motion/react'
import type { Chapter, ChapterKey, LandingCopy } from './copy'
import Image from 'next/image'
import { EASE, Eyebrow, MaskLine, Phone, Reveal } from './primitives'

// Her his kendi alan rengiyle aydınlanır (logo blokları): görev, plan, antrenman.
const GLOW: Record<ChapterKey, string> = {
  mind: '155 165 253',
  day: '27 190 244',
  body: '253 139 75',
}

const SHOT: Record<ChapterKey, string> = {
  mind: '/landing/phone-tasks.webp',
  day: '/landing/phone-plan.webp',
  body: '/landing/phone-nutrition.webp',
}

// Beden bölümünde telefonun yanında kas haritası kartı: uygulamadaki kartın kendisi.
function MuscleCard({ tr, className = '' }: { tr: boolean; className?: string }) {
  return (
    <div className={`overflow-hidden rounded-[22px] bg-white p-2 shadow-[0_40px_80px_-30px_rgb(0_0_0/0.9)] ring-1 ring-black/5 ${className}`}>
      <Image src={`/landing/muscle-balance${tr ? '' : '-en'}.webp`} alt="" width={684} height={789} sizes="240px" className="h-auto w-full" />
    </div>
  )
}

function ChapterShot({ chapter, tr, sizes }: { chapter: Chapter; tr: boolean; sizes?: string }) {
  return (
    <div className="relative">
      <Phone src={SHOT[chapter.key]} alt={chapter.alt} sizes={sizes} />
      {chapter.key === 'body' && <MuscleCard tr={tr} className="absolute -left-[22%] bottom-[10%] w-[58%]" />}
    </div>
  )
}

interface ChapterTextProps {
  chapter: Chapter
  tr: boolean
  onActive: (key: ChapterKey) => void
}

function ChapterText({ chapter, tr, onActive }: ChapterTextProps) {
  const ref = useRef<HTMLDivElement>(null)
  const active = useInView(ref, { margin: '-45% 0px -45% 0px' })
  useEffect(() => {
    if (active) onActive(chapter.key)
  }, [active, chapter.key, onActive])

  return (
    <div ref={ref} className="flex min-h-[85vh] flex-col justify-center py-16 lg:min-h-screen">
      <Reveal>
        <span className="font-display text-muted text-2xl italic">{chapter.numeral}</span>
      </Reveal>
      <h3 className="font-display text-primary mt-6 text-[clamp(2.6rem,5.4vw,5rem)] font-normal leading-[1.02] tracking-[-0.015em]">
        <MaskLine text={chapter.title} />
      </h3>
      <Reveal delay={0.15}>
        <p className="text-secondary mt-8 max-w-md text-pretty text-lg leading-relaxed">{chapter.desc}</p>
        <p className="text-muted mt-8 text-[13px] uppercase tracking-[0.22em]">{chapter.detail}</p>
      </Reveal>
      {/* Dar ekranda yapışkan sahne yok: ekran metnin altında. */}
      <Reveal delay={0.2} className="mx-auto mt-14 w-full max-w-[260px] translate-x-[8%] lg:hidden">
        <ChapterShot chapter={chapter} tr={tr} sizes="260px" />
      </Reveal>
    </div>
  )
}

export function Chapters({ copy, tr }: { copy: LandingCopy; tr: boolean }) {
  const [active, setActive] = useState<ChapterKey>('mind')
  const activeIndex = copy.chapters.findIndex((c) => c.key === active)

  return (
    <section id="chapters" className="relative scroll-mt-20 px-6">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <Eyebrow>{copy.chapters_label}</Eyebrow>
        </Reveal>
        <div className="lg:grid lg:grid-cols-[1fr_minmax(0,400px)] lg:gap-24">
          <div>
            {copy.chapters.map((c) => (
              <ChapterText key={c.key} chapter={c} tr={tr} onActive={setActive} />
            ))}
          </div>

          {/* Yapışkan sahne: tek cihaz, his değiştikçe ekran ve ışık değişir. */}
          <div className="hidden lg:block">
            <div className="sticky top-0 flex h-screen items-center">
              <div className="relative w-full">
                <div
                  aria-hidden
                  className="landing-glow pointer-events-none absolute left-1/2 top-1/2 h-[760px] w-[760px] -translate-x-1/2 -translate-y-1/2"
                  style={{ ['--glow' as string]: GLOW[active] }}
                />
                {/* Üç ekran üst üste durur, yalnız etkin olan görünür: hızlı kaydırmada takılan çıkış animasyonu olmaz. */}
                <div className="relative mx-auto grid w-[min(320px,calc((100vh-120px)*0.43))]">
                  {copy.chapters.map((c, i) => {
                    const on = c.key === active
                    const offset = i < activeIndex ? -40 : 40
                    return (
                      <motion.div
                        key={c.key}
                        aria-hidden={!on}
                        className="[grid-area:1/1]"
                        initial={false}
                        animate={{ opacity: on ? 1 : 0, y: on ? 0 : offset, scale: on ? 1 : 0.97 }}
                        transition={{ duration: 0.9, ease: EASE }}
                      >
                        <ChapterShot chapter={c} tr={tr} sizes="320px" />
                      </motion.div>
                    )
                  })}
                </div>
                <ol className="absolute -left-14 top-1/2 flex -translate-y-1/2 flex-col gap-5" aria-hidden>
                  {copy.chapters.map((c) => (
                    <li
                      key={c.key}
                      className={`font-display text-lg italic transition-colors duration-700 ${c.key === active ? 'text-primary' : 'text-subtle'}`}
                    >
                      {c.numeral}
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function ManifestoWord({ word, range, progress }: { word: string; range: [number, number]; progress: MotionValue<number> }) {
  const opacity = useTransform(progress, range, [0.14, 1])
  return (
    <motion.span aria-hidden style={{ opacity }} className="inline-block">
      {word}&nbsp;
    </motion.span>
  )
}

// Cümle kaydırdıkça kelime kelime yanar: sayfanın tek sesli anı.
export function Manifesto({ text }: { text: string }) {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.45'] })
  const words = text.split(' ')
  return (
    <section ref={ref} className="px-6 py-40 md:py-56">
      <p
        aria-label={text}
        className="font-display text-primary mx-auto max-w-5xl text-balance text-center text-[clamp(2.4rem,6vw,5.6rem)] leading-[1.06] tracking-[-0.015em]"
      >
        {words.map((w, i) => (
          <ManifestoWord key={`${w}-${i}`} word={w} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]} />
        ))}
      </p>
    </section>
  )
}
