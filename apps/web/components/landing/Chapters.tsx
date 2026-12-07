'use client'

import { createRef, useRef, useState, type ReactNode, type RefObject } from 'react'
import { RotateCcw } from 'lucide-react'
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from 'motion/react'
import type { Language } from '@/lib/i18n'
import type { Chapter, ChapterKey, LandingCopy } from './copy'
import {
  CtaLink,
  EASE,
  Reveal,
  ScrollRise,
  usePointerTilt,
  useWide,
  type RiseSpec,
} from './primitives'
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

interface SceneArgs {
  // Sahnenin içini oynatan kaydırma ilerlemesi; yoksa sahne kendi zamanıyla oynar.
  progress?: MotionValue<number>
  // Sabit sahnede bu sahne öne geçip yerine oturdu.
  settled?: boolean
}

interface Item {
  chapter: Chapter
  visual: (args: SceneArgs) => ReactNode
  extra?: ReactNode
}

function ChapterText({ chapter, extra }: Omit<Item, 'visual'>) {
  return (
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
  )
}

const COLS = 'lg:grid-cols-[minmax(0,1fr)_minmax(0,500px)] lg:gap-24'

// Yığılı düzen: SSR, JS'siz, dar ekran ve hareketi azalt. Geniş ekranda her satır bir ekran boyu,
// sabit sahneyle aynı yükseklik: hidrasyondan sonra sayfa boyu ve çapalar sıçramaz.
function ChapterRow({ item, index, scrub }: { item: Item; index: number; scrub: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'center center'] })
  return (
    <div className={`grid items-center gap-14 py-24 md:py-32 lg:min-h-[100svh] lg:py-0 ${COLS}`}>
      <ChapterText chapter={item.chapter} extra={item.extra} />
      <div ref={ref}>
        <ScrollRise spec={lift(index)}>
          {item.visual({ progress: scrub ? scrollYProgress : undefined })}
        </ScrollRise>
      </div>
    </div>
  )
}

// Metin bloğunun ilerlemesi: 0 blok alttan girerken, 0.5 ekranı tam kaplarken, 1 üstten çıkarken.
const STOPS = [0.1, 0.45, 0.6, 0.92]
// Opaklık daha dar: eski sahne sönmeden yenisi belirmez, iki sahne üst üste bulanmaz.
// Sıradaki bloğun ilerlemesi bu bloğunkinden 0.5 geride.
const FADE = [0.22, 0.45, 0.6, 0.72]
// Gizli sahne tıklanmaz ve okunmaz: opaklık yarıyı geçtiği aralık.
const ACTIVE: [number, number] = [0.34, 0.66]
const SETTLED_AT = 0.45

interface StageSceneProps {
  item: Item
  target: RefObject<HTMLDivElement | null>
  first: boolean
  last: boolean
}

// Sabit sahnedeki tek görsel: kendi metni gelirken alttan eğilerek girer, sıradaki metin gelirken
// geriye yatıp yukarı çıkar. İçi aynı ilerlemeyle oynar; geri kaydırınca geri sarılır.
function StageScene({ item, target, first, last }: StageSceneProps) {
  const { scrollYProgress: p } = useScroll({ target, offset: ['start end', 'end start'] })
  const y = useTransform(p, STOPS, [160, 0, 0, last ? 0 : -140])
  const rotateX = useTransform(p, STOPS, [28, 0, 0, last ? 0 : -24])
  const scale = useTransform(p, STOPS, [0.9, 1, 1, last ? 1 : 0.94])
  const opacity = useTransform(p, FADE, [first ? 1 : 0, 1, 1, last ? 1 : 0])
  const inner = useTransform(p, [0.15, 0.6], [0, 1])
  const [phase, setPhase] = useState({ active: first, settled: false })
  useMotionValueEvent(p, 'change', (v) => {
    const active = v >= ACTIVE[0] && (last || v < ACTIVE[1])
    const settled = active && v >= SETTLED_AT
    setPhase((s) => (s.active === active && s.settled === settled ? s : { active, settled }))
  })
  return (
    <motion.div
      className="self-center [grid-area:1/1]"
      style={{ y, rotateX, scale, opacity, transformPerspective: 1400 }}
      inert={!phase.active}
      aria-hidden={!phase.active}
    >
      {item.visual({ progress: inner, settled: phase.settled })}
    </motion.div>
  )
}

// Geniş ekranda sabit sahne: metin akar, sağdaki sahne yerinde kalır, sahneler sırayla değişir.
function PinnedChapters({ items }: { items: readonly Item[] }) {
  // Her metin bloğunun ref'i bir kez kurulur: sahne ilerlemesini kendi bloğundan okur.
  const [blocks] = useState<Record<ChapterKey, RefObject<HTMLDivElement | null>>>(() => ({
    mind: createRef(),
    day: createRef(),
    body: createRef(),
  }))
  const stage = useRef<HTMLDivElement>(null)
  const tilt = usePointerTilt(stage, 4)
  return (
    <div className={`grid ${COLS}`}>
      <div>
        {items.map((item, i) => (
          <div
            key={item.chapter.key}
            ref={blocks[item.chapter.key]}
            className="flex min-h-[100svh] flex-col justify-center"
          >
            <ChapterText chapter={item.chapter} extra={item.extra} />
          </div>
        ))}
      </div>
      <div ref={stage} className="sticky top-0 flex h-[100svh] items-center pt-[72px]">
        <motion.div
          className="grid w-full"
          style={{ rotateX: tilt.rotateX, rotateY: tilt.rotateY, transformPerspective: 1600 }}
        >
          {items.map((item, i) => (
            <StageScene
              key={item.chapter.key}
              item={item}
              target={blocks[item.chapter.key]}
              first={i === 0}
              last={i === items.length - 1}
            />
          ))}
        </motion.div>
      </div>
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
  const reduce = useReducedMotion()
  const { mounted, wide } = useWide()
  const byKey = (key: ChapterKey) => copy.chapters.find((c) => c.key === key)
  const mind = byKey('mind')
  const today = byKey('day')
  const body = byKey('body')

  const items: Item[] = []
  if (mind)
    items.push({
      chapter: mind,
      visual: ({ progress }) => <PrioritySort s={copy.scene} lang={lang} progress={progress} />,
    })
  if (today)
    items.push({
      chapter: today,
      extra: <DayExtra copy={copy} changed={day.changed} onReset={day.reset} />,
      visual: ({ settled }) => <DaySchedule state={day} settled={settled} />,
    })
  if (body)
    items.push({
      chapter: body,
      visual: ({ progress }) => <BodyScene s={copy.scene} progress={progress} />,
    })

  const scrub = mounted && !reduce
  return (
    <section id="chapters" className="relative scroll-mt-20 px-6">
      <div className="mx-auto max-w-6xl">
        {scrub && wide ? (
          <PinnedChapters items={items} />
        ) : (
          items.map((item, i) => (
            <ChapterRow key={item.chapter.key} item={item} index={i} scrub={scrub} />
          ))
        )}
      </div>
    </section>
  )
}
