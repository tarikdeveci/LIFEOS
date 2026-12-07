'use client'

import { useEffect, useRef, useState } from 'react'
import {
  animate,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from 'motion/react'
import { calculateWsjf } from '@lifeos/shared/utils'
import type { Language } from '@/lib/i18n'
import type { SceneCopy } from '../copy'
import { EASE, span, useProgress } from '../primitives'

const COUNT_S = 0.9
const SORT_MS = 1500
// Kaydırmalı modda puanlar bu aralıkta sayar; dizilme histerezisli: üstte dizilir, altta geri döner.
const COUNT_AT: [number, number] = [0.1, 0.6]
const SORT_ON = 0.7
const SORT_OFF = 0.5

function formatScore(v: number, lang: Language): string {
  return v.toLocaleString(lang === 'tr' ? 'tr-TR' : 'en-US', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  })
}

interface ScoreProps {
  value: number
  play: boolean
  instant: boolean
  lang: Language
  top: boolean
  progress?: MotionValue<number>
}

function Score({ value, play, instant, lang, top, progress }: ScoreProps) {
  const mv = useMotionValue(0)
  const text = useTransform(mv, (v) => formatScore(v, lang))
  useProgress(progress, (v) => mv.set(value * span(v, ...COUNT_AT)))
  useEffect(() => {
    if (progress || !play) return
    if (instant) {
      mv.set(value)
      return
    }
    const run = animate(mv, value, { duration: COUNT_S, ease: EASE })
    return () => run.stop()
  }, [play, instant, value, mv, progress])
  return (
    <motion.span
      className={`w-12 text-right text-sm font-semibold tabular-nums ${top ? 'text-accent' : 'text-secondary'}`}
    >
      {text}
    </motion.span>
  )
}

// Görevler girildiği sırayla durur; görünür olunca puanlar uygulamanın formülüyle hesaplanır ve
// liste puana göre dizilir. En üstteki satır sabah ilk bakacağın iş.
// progress verilirse saat yerine kaydırma oynatır: geri kaydırınca puanlar geri sayar.
interface PrioritySortProps {
  s: SceneCopy
  lang: Language
  progress?: MotionValue<number>
}

export function PrioritySort({ s, lang, progress }: PrioritySortProps) {
  const ref = useRef<HTMLDivElement>(null)
  const seen = useInView(ref, { once: true, amount: 0.6 })
  const reduce = Boolean(useReducedMotion())
  const [sorted, setSorted] = useState(false)

  const rows = s.priority_tasks.map((t, i) => ({ ...t, id: i, score: calculateWsjf(t.scores) }))
  const order = sorted ? [...rows].sort((a, b) => b.score - a.score) : rows
  const play = seen || reduce

  useProgress(progress, (v) => {
    if (v >= SORT_ON) setSorted(true)
    else if (v < SORT_OFF) setSorted(false)
  })
  useEffect(() => {
    if (reduce) {
      setSorted(true)
      return
    }
    if (progress || !seen) return
    const id = window.setTimeout(() => setSorted(true), SORT_MS)
    return () => window.clearTimeout(id)
  }, [seen, reduce, progress])

  return (
    <div ref={ref} className="bg-surface rounded-3xl p-6 ring-1 ring-white/[0.06]">
      <div className="flex items-baseline justify-between gap-4">
        <p className="text-primary text-sm font-semibold">{s.priority_title}</p>
        <p className="text-muted text-right text-xs">{s.priority_formula}</p>
      </div>
      <ol className="mt-5 space-y-1.5">
        {order.map((r, i) => {
          const top = sorted && i === 0
          return (
            <motion.li
              key={r.id}
              layout={!reduce}
              transition={{ layout: { duration: 0.9, ease: EASE } }}
              className="flex min-h-12 items-center gap-3 rounded-2xl px-3"
              style={{
                background: top
                  ? 'rgb(var(--color-accent) / 0.12)'
                  : 'rgb(var(--color-elevated) / 0.6)',
              }}
            >
              <span
                className="h-6 w-1 shrink-0 rounded-full transition-colors duration-700"
                style={{
                  background: top ? 'rgb(var(--color-accent))' : 'rgb(var(--color-border))',
                }}
              />
              <span
                className={`min-w-0 flex-1 truncate text-[15px] ${top ? 'text-primary font-semibold' : 'text-secondary'}`}
              >
                {r.title}
              </span>
              <Score
                value={r.score}
                play={play}
                instant={reduce}
                lang={lang}
                top={top}
                progress={progress}
              />
            </motion.li>
          )
        })}
      </ol>
    </div>
  )
}
