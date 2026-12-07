'use client'

import { useEffect, useRef, useState } from 'react'
import { motion, useInView, type Variants } from 'motion/react'
import { getLandingCopy, type Chapter, type ChapterKey, type LandingCopy, type ScreenKey } from './copy'
import Image from 'next/image'
import { LiveScreen } from './LiveScreens'
import { EASE, Phone, Reveal } from './primitives'

const SCREEN: Record<ChapterKey, ScreenKey> = { mind: 'tasks', day: 'plan', body: 'nutrition' }

// Beden bölümünde telefonun yanında kas haritası kartı: uygulamadaki kartın kendisi.
function MuscleCard({ tr, className = '' }: { tr: boolean; className?: string }) {
  return (
    <div className={`overflow-hidden rounded-[22px] bg-white p-2 shadow-[0_40px_80px_-30px_rgb(0_0_0/0.9)] ring-1 ring-black/5 ${className}`}>
      <Image src={`/landing/muscle-balance${tr ? '' : '-en'}.webp`} alt="" width={684} height={789} sizes="240px" className="h-auto w-full" />
    </div>
  )
}

// Kas kartı çubuklar dolduktan sonra gelir, gri başlar ve renklenir.
const MUSCLE: Variants = {
  rest: { opacity: 0, y: 24, scale: 0.96, filter: 'grayscale(1)', transition: { duration: 0, delay: 1 } },
  live: {
    opacity: 1,
    y: 0,
    scale: 1,
    filter: 'grayscale(0)',
    transition: { duration: 0.9, delay: 0.9, ease: EASE, filter: { duration: 1.2, delay: 1.4 } },
  },
}

interface ChapterShotProps {
  chapter: Chapter
  tr: boolean
  play: boolean
  sizes?: string
}

// play: ekran sahnedeyken içindeki arayüz kendi hareketini yapar (LiveScreens).
function ChapterShot({ chapter, tr, play, sizes }: ChapterShotProps) {
  const src = getLandingCopy(tr ? 'tr' : 'en').screens[SCREEN[chapter.key]]
  return (
    <motion.div className="relative" initial="rest" animate={play ? 'live' : 'rest'}>
      <Phone src={src} alt={chapter.alt} sizes={sizes}>
        <LiveScreen chapter={chapter.key} src={src} tr={tr} />
      </Phone>
      {chapter.key === 'body' && (
        <motion.div variants={MUSCLE} className="absolute -left-[22%] bottom-[10%] w-[58%]">
          <MuscleCard tr={tr} />
        </motion.div>
      )}
    </motion.div>
  )
}

// Dar ekranda ekran metnin altında; görünür olunca oynar.
function InlineShot({ chapter, tr }: { chapter: Chapter; tr: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  const seen = useInView(ref, { amount: 0.5 })
  return (
    <div ref={ref}>
      <ChapterShot chapter={chapter} tr={tr} play={seen} sizes="260px" />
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
    <div ref={ref} className="flex flex-col justify-center py-20 lg:min-h-screen lg:py-16">
      <Reveal>
        <h3 className="font-display text-primary text-[clamp(2.25rem,4.4vw,3.75rem)] font-semibold leading-[1.05] tracking-[-0.025em]">
          {chapter.title}
        </h3>
        <p className="text-secondary mt-6 max-w-md text-pretty text-lg leading-relaxed">{chapter.desc}</p>
        <p className="text-muted mt-6 text-sm">{chapter.detail}</p>
      </Reveal>
      {/* Dar ekranda yapışkan sahne yok: ekran metnin altında. */}
      <Reveal delay={0.2} className="mx-auto mt-12 w-full max-w-[260px] translate-x-[8%] lg:hidden">
        <InlineShot chapter={chapter} tr={tr} />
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
                        <ChapterShot chapter={c} tr={tr} play={on} sizes="320px" />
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
