'use client'

import { useEffect, useRef, useState } from 'react'
import { motion, useInView } from 'motion/react'
import type { Chapter, ChapterKey, LandingCopy } from './copy'
import Image from 'next/image'
import { EASE, Phone, Reveal } from './primitives'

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
        <h3 className="font-display text-primary text-[clamp(2.25rem,4.4vw,3.75rem)] font-semibold leading-[1.05] tracking-[-0.035em]">
          {chapter.title}
        </h3>
        <p className="text-secondary mt-6 max-w-md text-pretty text-lg leading-relaxed">{chapter.desc}</p>
        <p className="text-muted mt-6 text-sm">{chapter.detail}</p>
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
        <div className="lg:grid lg:grid-cols-[1fr_minmax(0,400px)] lg:gap-24">
          <div>
            {copy.chapters.map((c) => (
              <ChapterText key={c.key} chapter={c} tr={tr} onActive={setActive} />
            ))}
          </div>

          {/* Yapışkan sahne: tek cihaz, his değiştikçe ekran değişir. */}
          <div className="hidden lg:block">
            <div className="sticky top-0 flex h-screen items-center">
              <div className="relative w-full">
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
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
