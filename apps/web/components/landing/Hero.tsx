'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { useMotionValueEvent, useReducedMotion, useScroll } from 'motion/react'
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

const stageOf = (p: number) => (p < 0.3 ? 0 : p < 0.72 ? 1 : 2)

export function Hero({ cta, note, copy }: HeroProps) {
  const reduce = useReducedMotion()
  const sectionRef = useRef<HTMLElement>(null)
  const hostRef = useRef<HTMLDivElement>(null)
  const sceneRef = useRef<BlockScene | null>(null)
  const [mode, setMode] = useState<Mode>('pending')
  const [stage, setStage] = useState(0)
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end end'] })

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
        sceneRef.current = mountBlockScene(hostRef.current)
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
  }, [reduce, scrollYProgress])

  useMotionValueEvent(scrollYProgress, 'change', (p) => {
    sceneRef.current?.setProgress(p)
    setStage(stageOf(p))
  })

  useEffect(() => {
    if (mode !== 'scene') return
    const onMove = (e: PointerEvent) => {
      sceneRef.current?.setPointer((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1)
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [mode])

  const scrolling = mode !== 'still'

  return (
    <section ref={sectionRef} className={`relative ${scrolling ? 'h-[260vh]' : ''}`}>
      <div className="sticky top-0 flex h-svh min-h-[560px] flex-col overflow-hidden">
        <div
          ref={hostRef}
          aria-hidden
          className={`absolute inset-0 transition-opacity duration-1000 ${mode === 'scene' ? 'opacity-100' : 'opacity-0'}`}
        />

        {mode === 'still' && (
          <div className="pointer-events-none absolute inset-x-0 bottom-6 flex justify-center lg:inset-y-0 lg:right-[8%] lg:left-auto lg:items-center">
            <LogoMark title={copy.hero_scene_alt} className="h-48 w-48 sm:h-64 sm:w-64 lg:h-[26rem] lg:w-[26rem]" />
          </div>
        )}

        <div className="relative mx-auto flex w-full max-w-6xl flex-1 flex-col px-6 pt-28 lg:justify-center lg:pt-0">
          <div className="max-w-xl">
            <p className="text-muted mb-6 font-mono text-xs tracking-widest">{copy.hero_eyebrow}</p>
            <h1 className="text-4xl leading-[1.05] font-bold tracking-tight text-balance sm:text-5xl lg:text-7xl">
              <span className="text-muted block">{copy.hero_title_mess}</span>
              <span className="text-primary block">{copy.hero_title_plan}</span>
            </h1>
            <p className="text-secondary mt-6 max-w-md text-base leading-relaxed text-pretty md:text-lg">
              {copy.hero_desc}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
              <Link
                href="/register"
                className="bg-ink text-on-ink hover:bg-ink/90 inline-flex min-h-11 items-center justify-center rounded-xl px-6 py-3 text-base font-semibold"
              >
                {cta}
              </Link>
              <p className="text-muted text-sm">{note}</p>
            </div>
          </div>

          {scrolling && (
            <ol className="mt-auto mb-8 hidden gap-6 font-mono text-xs sm:flex lg:absolute lg:bottom-10 lg:left-6 lg:mb-0">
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
        </div>

        <a
          href="#features"
          className="text-secondary hover:text-primary relative mx-auto mb-6 hidden min-h-11 w-fit items-center gap-3 text-sm lg:absolute lg:right-6 lg:bottom-6 lg:mb-0 lg:flex"
        >
          {copy.hero_scroll} <span aria-hidden>↓</span>
        </a>
      </div>
    </section>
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
