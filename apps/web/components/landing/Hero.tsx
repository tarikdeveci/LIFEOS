'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from 'motion/react'
import type { LandingCopy } from './copy'
import type { BlockScene } from './blockScene'

interface HeroProps {
  cta: string
  note: string
  copy: LandingCopy
}

// pending: sahne yükleniyor. scene: three.js çalışıyor. still: hareket azaltılmış
// veya WebGL yok, logo durağan çizilir ve bölüm kaydırma sahnesine dönüşmez.
type Mode = 'pending' | 'scene' | 'still'

function hasWebGL() {
  try {
    const c = document.createElement('canvas')
    return Boolean(c.getContext('webgl2') ?? c.getContext('webgl'))
  } catch {
    return false
  }
}

// blockScene.ts'deki LOCK_AT ile aynı; sahne dinamik yüklendiği için sabit burada tekrar.
const LOCK_AT = 0.78
const stageOf = (p: number) => (p < 0.25 ? 0 : p < 0.62 ? 1 : 2)

export function Hero({ cta, note, copy }: HeroProps) {
  const reduce = useReducedMotion()
  const sectionRef = useRef<HTMLElement>(null)
  const hostRef = useRef<HTMLDivElement>(null)
  const sceneRef = useRef<BlockScene | null>(null)
  const [mode, setMode] = useState<Mode>('pending')
  const [stage, setStage] = useState(0)
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end end'] })

  // Başlık kaydırmanın başında çekilir; gün şeritleri ve logo sahneyi tek başına taşır.
  const introOpacity = useTransform(scrollYProgress, [0.03, 0.18], [1, 0])
  const introY = useTransform(scrollYProgress, [0.03, 0.18], [0, -80])
  const introEvents = useTransform(scrollYProgress, (p) => (p < 0.15 ? 'auto' : 'none'))
  const dayOpacity = useTransform(scrollYProgress, [0.3, 0.38, 0.5, 0.56], [0, 1, 1, 0])
  const dayY = useTransform(scrollYProgress, [0.3, 0.38], [24, 0])
  const lockOpacity = useTransform(scrollYProgress, [LOCK_AT - 0.01, LOCK_AT + 0.06], [0, 1])
  const lockY = useTransform(scrollYProgress, [LOCK_AT - 0.01, LOCK_AT + 0.06], [40, 0])
  const lockScale = useTransform(scrollYProgress, [LOCK_AT - 0.01, LOCK_AT + 0.06], [1.15, 1])
  const lockEvents = useTransform(scrollYProgress, (p) => (p > LOCK_AT + 0.02 ? 'auto' : 'none'))

  useEffect(() => {
    if (reduce || !hasWebGL()) {
      setMode('still')
      return
    }
    let cancelled = false
    void (async () => {
      try {
        const { mountBlockScene } = await import('./blockScene')
        if (cancelled || !hostRef.current) return
        sceneRef.current = mountBlockScene(hostRef.current, copy.hero_chaos)
        sceneRef.current.setProgress(scrollYProgress.get())
        setMode('scene')
      } catch {
        if (!cancelled) setMode('still')
      }
    })()
    return () => {
      cancelled = true
      sceneRef.current?.dispose()
      sceneRef.current = null
    }
  }, [reduce, scrollYProgress, copy.hero_chaos])

  useMotionValueEvent(scrollYProgress, 'change', (p) => {
    sceneRef.current?.setProgress(p)
    setStage(stageOf(p))
  })

  useEffect(() => {
    if (mode !== 'scene') return
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      sceneRef.current?.setPointer((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1)
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [mode])

  const scrolling = mode !== 'still'
  const still = mode === 'still'

  return (
    <section ref={sectionRef} className={`relative ${scrolling ? 'h-[300vh]' : ''}`}>
      <div className="sticky top-0 flex h-svh min-h-[560px] flex-col overflow-hidden">
        <div
          ref={hostRef}
          aria-hidden
          className={`absolute inset-0 transition-opacity duration-500 ${mode === 'scene' ? 'opacity-100' : 'opacity-0'}`}
        />

        {still && (
          <div className="pointer-events-none absolute inset-x-0 bottom-6 flex justify-center lg:inset-y-0 lg:right-[8%] lg:left-auto lg:items-center">
            <LogoMark title={copy.hero_scene_alt} className="h-48 w-48 sm:h-64 sm:w-64 lg:h-[26rem] lg:w-[26rem]" />
          </div>
        )}

        <motion.div
          style={still ? undefined : { opacity: introOpacity, y: introY, pointerEvents: introEvents }}
          className="relative mx-auto flex w-full max-w-6xl flex-1 flex-col px-6 pt-28 lg:justify-center lg:pt-0"
        >
          <div className="max-w-xl">
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.5 }}
              className="text-muted mb-6 font-mono text-xs tracking-widest"
            >
              {copy.hero_eyebrow}
            </motion.p>
            <h1 className="text-4xl leading-[1.05] font-bold tracking-tight text-balance sm:text-5xl lg:text-7xl">
              <Words text={copy.hero_title_mess} className="text-muted" start={0.3} />
              <Words text={copy.hero_title_plan} className="text-primary" start={0.55} />
            </h1>
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.95, duration: 0.6 }}
              className="text-secondary mt-6 max-w-md text-base leading-relaxed text-pretty md:text-lg"
            >
              {copy.hero_desc}
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.1, duration: 0.6 }}
              className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3"
            >
              <CtaLink label={cta} />
              <p className="text-muted text-sm">{note}</p>
            </motion.div>
          </div>
        </motion.div>

        {scrolling && (
          <>
            <motion.p
              style={{ opacity: dayOpacity, y: dayY }}
              className="text-primary pointer-events-none absolute inset-x-0 top-24 px-6 text-center text-2xl font-bold tracking-tight text-balance md:top-28 md:text-4xl"
            >
              {copy.hero_day_caption}
            </motion.p>

            <motion.div
              style={{ opacity: lockOpacity, y: lockY, scale: lockScale, pointerEvents: lockEvents }}
              className="absolute inset-x-0 bottom-[9%] flex flex-col items-center gap-5 px-6 text-center"
            >
              <p className="text-primary max-w-3xl text-3xl leading-tight font-bold tracking-tight text-balance md:text-5xl">
                {copy.hero_lock_title}
              </p>
              <CtaLink label={cta} />
            </motion.div>

            <ol className="pointer-events-none absolute bottom-6 left-6 hidden gap-6 font-mono text-xs sm:flex">
              {copy.hero_stages.map((label, i) => (
                <li
                  key={label}
                  aria-current={stage === i ? 'step' : undefined}
                  className={`flex items-center gap-2 transition-colors duration-300 ${
                    stage === i ? 'text-primary' : 'text-muted'
                  }`}
                >
                  <span
                    className={`h-px transition-all duration-500 ${stage === i ? 'bg-primary w-8' : 'bg-border w-4'}`}
                  />
                  {String(i + 1).padStart(2, '0')} {label}
                </li>
              ))}
            </ol>
          </>
        )}

        <a
          href="#features"
          className="text-secondary hover:text-primary absolute right-6 bottom-6 hidden min-h-11 items-center gap-3 text-sm lg:flex"
        >
          {copy.hero_scroll} <span aria-hidden>↓</span>
        </a>
      </div>
    </section>
  )
}

function CtaLink({ label }: { label: string }) {
  return (
    <Link
      href="/register"
      className="bg-ink text-on-ink hover:bg-ink/90 inline-flex min-h-11 items-center justify-center rounded-xl px-6 py-3 text-base font-semibold transition-transform hover:-translate-y-0.5 active:translate-y-0"
    >
      {label}
    </Link>
  )
}

// Başlık kelime kelime aşağıdan yükselir; patlamayla aynı anda.
function Words({ text, className, start }: { text: string; className: string; start: number }) {
  return (
    <span className={`block ${className}`}>
      {text.split(' ').map((word, i) => (
        <span key={`${word}-${i}`} className="inline-block overflow-hidden pb-[0.08em] align-bottom">
          <motion.span
            className="inline-block"
            initial={{ y: '105%' }}
            animate={{ y: 0 }}
            transition={{ delay: start + i * 0.07, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          >
            {word}
          </motion.span>
          {' '}
        </span>
      ))}
    </span>
  )
}

interface LogoMarkProps {
  title: string
  className?: string
}

// logo-mark.svg ile aynı çizim; sahne açılamadığında yerine durur.
function LogoMark({ title, className }: LogoMarkProps) {
  const parts = [
    { id: 'plan', y: 14.5, w: 33, h: 22, top: '#1BBEF4', bottom: '#159DCA' },
    { id: 'workout', y: 39.5, w: 33, h: 15, top: '#FD8B4B', bottom: '#DF6711' },
    { id: 'nutrition', y: 57.5, w: 33, h: 21, top: '#1CCF6D', bottom: '#15AB59' },
    { id: 'tasks', y: 81.5, w: 66, h: 19, top: '#9BA5FD', bottom: '#787EFC' },
  ]
  return (
    <svg viewBox="0 0 120 120" role="img" aria-label={title} className={className}>
      <defs>
        {parts.map((p) => (
          <linearGradient key={p.id} id={`hero-${p.id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={p.top} />
            <stop offset="1" stopColor={p.bottom} />
          </linearGradient>
        ))}
      </defs>
      {parts.map((p) => (
        <rect key={p.id} x="31" y={p.y} width={p.w} height={p.h} rx="5" fill={`url(#hero-${p.id})`} />
      ))}
    </svg>
  )
}
