'use client'

import { useEffect, useRef, useState } from 'react'
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react'
import type { LandingCopy } from './copy'
import type { BlockScene } from './blockScene'
import { CtaLink, GLOW, Glow, LogoMark, Words } from './primitives'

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
const LENS = 168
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

  // Sıvı cam mercek: imleci yaylı izler, arkasındaki blokları kenarında büker.
  const lensX = useSpring(0, { stiffness: 140, damping: 18, mass: 0.6 })
  const lensY = useSpring(0, { stiffness: 140, damping: 18, mass: 0.6 })
  const [lensOn, setLensOn] = useState(false)

  useEffect(() => {
    if (mode !== 'scene') return
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      sceneRef.current?.setPointer(
        (e.clientX / window.innerWidth) * 2 - 1,
        (e.clientY / window.innerHeight) * 2 - 1,
      )
      lensX.set(e.clientX - LENS / 2)
      lensY.set(e.clientY - LENS / 2)
      setLensOn(true)
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [mode, lensX, lensY])

  const scrolling = mode !== 'still'
  const still = mode === 'still'

  return (
    <section ref={sectionRef} className={`relative ${scrolling ? 'h-[300vh]' : ''}`}>
      <div className="sticky top-0 flex h-svh min-h-[560px] flex-col overflow-hidden">
        {/* Sahnenin arkasında blok renklerinden gelen ışık; sayfanın geri kalanı aynı ışıkla devam eder. */}
        <Glow rgb={GLOW.tasks} className="top-[12%] right-[6%] h-[70vh] w-[50vw] max-lg:hidden" />
        <Glow rgb={GLOW.plan} className="top-[40%] right-[30%] h-[50vh] w-[30vw] opacity-70 max-lg:hidden" />
        <div
          ref={hostRef}
          aria-hidden
          className={`absolute inset-x-0 top-[74px] bottom-0 transition-opacity duration-500 ${mode === 'scene' ? 'opacity-100' : 'opacity-0'}`}
        />
        {mode === 'scene' && (
          <motion.div
            aria-hidden
            style={{ x: lensX, y: lensY, width: LENS, height: LENS }}
            className={`landing-glass landing-lens pointer-events-none absolute top-0 left-0 z-10 rounded-full transition-opacity duration-500 max-lg:hidden ${lensOn ? 'opacity-100' : 'opacity-0'}`}
          />
        )}

        {still && (
          <div className="pointer-events-none absolute inset-x-0 bottom-6 flex justify-center lg:inset-y-0 lg:right-[8%] lg:left-auto lg:items-center">
            <LogoMark
              title={copy.hero_scene_alt}
              className="h-48 w-48 sm:h-64 sm:w-64 lg:h-[26rem] lg:w-[26rem]"
            />
          </div>
        )}

        <motion.div
          style={
            still ? undefined : { opacity: introOpacity, y: introY, pointerEvents: introEvents }
          }
          className="relative mx-auto flex w-full max-w-7xl flex-1 flex-col px-6 pt-28 lg:justify-center lg:pt-0"
        >
          <div className="max-w-2xl">
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.5 }}
              className="landing-glass text-secondary mb-7 inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-sm"
            >
              {copy.hero_eyebrow}
            </motion.p>
            <h1 className="text-[2.75rem] leading-[0.95] font-semibold tracking-[-0.045em] text-balance sm:text-6xl lg:text-[5.75rem]">
              <Words text={copy.hero_title_mess} className="text-subtle" start={0.3} />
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
              className="text-primary pointer-events-none absolute inset-x-0 top-24 px-6 text-center text-3xl font-semibold tracking-[-0.035em] text-balance md:top-28 md:text-5xl"
            >
              {copy.hero_day_caption}
            </motion.p>

            <motion.div
              style={{
                opacity: lockOpacity,
                y: lockY,
                scale: lockScale,
                pointerEvents: lockEvents,
              }}
              className="absolute inset-x-0 bottom-24 flex flex-col items-center gap-5 px-6 text-center"
            >
              <p className="text-primary max-w-4xl text-4xl leading-[0.98] font-semibold tracking-[-0.04em] text-balance md:text-7xl">
                {copy.hero_lock_title}
              </p>
              <CtaLink label={cta} />
            </motion.div>
          </>
        )}

        {/* Alt satır hero metniyle aynı kapta: sol kenar başlığa, sağ kenar menüye hizalı. */}
        <div className="pointer-events-none absolute inset-x-0 bottom-6">
          <div className="mx-auto flex min-h-11 max-w-7xl items-center justify-between px-6">
            {scrolling && (
              <ol className="hidden gap-6 font-mono text-xs sm:flex">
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
            )}
            <a
              href="#features"
              className="text-secondary hover:text-primary pointer-events-auto ml-auto hidden min-h-11 items-center gap-3 text-sm lg:flex"
            >
              {copy.hero_scroll} <span aria-hidden>↓</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
