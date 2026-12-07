'use client'

import { useEffect, useRef, useState } from 'react'
import { motion, useInView, useReducedMotion, type MotionValue } from 'motion/react'
import type { SceneCopy } from '../copy'
import { EASE, span, useProgress } from '../primitives'
import { MuscleMap, type MuscleLoad } from './MuscleMap'

// Uygulamanın ekran görüntüsündeki kahvaltının gerçek sonucu.
const MEAL = { kcal: 426, grams: [28, 30, 21] } as const
const MACRO_ALPHA = [1, 0.66, 0.4] as const

// Örnek 30 gün: göğüs ve bacak ağırlıklı bir program.
const LOAD: MuscleLoad = {
  chest: 4,
  quadriceps: 4,
  deltoids: 3,
  triceps: 3,
  'upper-back': 3,
  gluteal: 3,
  biceps: 2,
  hamstring: 2,
  trapezius: 2,
  abs: 1,
  obliques: 1,
  'lower-back': 1,
  calves: 1,
  forearm: 1,
}

const TYPE_MS = 38
// Kaydırmalı modda cümle bu aralıkta yazılır; geri kaydırınca silinir.
const TYPE_AT: [number, number] = [0.05, 0.5]

// Cümle harf harf yazılır, bitince sonuç gelir. Hareket azaltıldıysa her şey baştan yerinde.
function useTyped(
  text: string,
  play: boolean,
  instant: boolean,
  progress?: MotionValue<number>,
): number {
  const [n, setN] = useState(instant ? text.length : 0)
  useProgress(progress, (v) => setN(Math.round(text.length * span(v, ...TYPE_AT))))
  useEffect(() => {
    if (instant) {
      setN(text.length)
      return
    }
    if (progress || !play) return
    const id = window.setInterval(() => setN((v) => (v >= text.length ? v : v + 1)), TYPE_MS)
    return () => window.clearInterval(id)
  }, [text, play, instant, progress])
  return n
}

interface SceneProps {
  s: SceneCopy
  progress?: MotionValue<number>
}

function MealCard({ s, progress }: SceneProps) {
  const ref = useRef<HTMLDivElement>(null)
  const seen = useInView(ref, { once: true, amount: 0.6 })
  const reduce = Boolean(useReducedMotion())
  const typed = useTyped(s.meal_input, seen, reduce, progress)
  const done = typed >= s.meal_input.length
  const total = MEAL.grams.reduce((a, b) => a + b, 0)

  return (
    <div ref={ref} className="bg-surface rounded-3xl p-6 ring-1 ring-white/[0.06]">
      <p className="text-muted text-xs">{s.meal_label}</p>
      <p className="text-primary mt-2 min-h-[3.25rem] text-lg leading-snug">
        {s.meal_input.slice(0, typed)}
        {!done && (
          <span className="bg-success ml-0.5 inline-block h-5 w-0.5 translate-y-1 animate-pulse" />
        )}
      </p>

      <motion.div
        initial={false}
        animate={{ opacity: done ? 1 : 0, y: done ? 0 : 8 }}
        transition={{ duration: 0.6, ease: EASE }}
        className="mt-5"
      >
        <p className="text-primary font-display text-4xl font-semibold tracking-tight tabular-nums">
          {MEAL.kcal}
          <span className="text-muted ml-1.5 text-base font-normal">kcal</span>
        </p>
        {/* Tek çubukta üç makro, gram payına göre. */}
        <div className="mt-4 flex h-2 gap-1 overflow-hidden rounded-full">
          {MEAL.grams.map((g, i) => (
            <motion.span
              key={s.macros[i]}
              initial={false}
              animate={{ flexGrow: done ? g / total : 0.0001 }}
              transition={{ duration: 0.9, delay: 0.15 + i * 0.12, ease: EASE }}
              className="block h-full basis-0 rounded-full"
              style={{ background: `rgb(var(--color-success) / ${MACRO_ALPHA[i]})` }}
            />
          ))}
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2 text-sm">
          {MEAL.grams.map((g, i) => (
            <span key={s.macros[i]} className="text-secondary">
              <span className="text-primary font-semibold tabular-nums">{g} g</span> {s.macros[i]}
            </span>
          ))}
        </div>
        <p className="text-muted mt-5 text-xs">{s.meal_note}</p>
      </motion.div>
    </div>
  )
}

// Geniş ekranda iki kart üst üste tek ekrana sığar: kas haritası orada daha dar.
export function BodyScene({ s, progress }: SceneProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
      <MealCard s={s} progress={progress} />
      <div className="bg-surface rounded-3xl p-6 ring-1 ring-white/[0.06]">
        <div className="flex items-baseline justify-between">
          <p className="text-muted text-xs">{s.muscle_title}</p>
          <p className="text-subtle text-xs">{s.sample}</p>
        </div>
        <div className="mx-auto mt-2 max-w-[340px] lg:max-w-[250px]">
          <MuscleMap
            load={LOAD}
            labels={{ front: s.muscle_front, back: s.muscle_back, legend: s.muscle_legend }}
            progress={progress}
          />
        </div>
      </div>
    </div>
  )
}
