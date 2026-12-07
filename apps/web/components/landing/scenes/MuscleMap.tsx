'use client'

import { useRef } from 'react'
import { motion, useInView, useReducedMotion, useTransform, type MotionValue } from 'motion/react'
import { EASE } from '../primitives'
import { BODY_BACK, BODY_FRONT, type BodyPart } from './bodyPaths'

// Kademe: 0 yok, 1 az, 4 en çok. Uygulamadaki kas kartının rengi ve kademeleri (antrenman rengi,
// 40/70/B0/FF hex saydamlık).
export type MuscleLevel = 0 | 1 | 2 | 3 | 4
export type MuscleLoad = Readonly<Record<string, MuscleLevel>>

const RAMP: Record<Exclude<MuscleLevel, 0>, number> = { 1: 0.25, 2: 0.44, 3: 0.69, 4: 1 }
const BASE = 'rgb(var(--color-border))'
const WORKOUT = 'rgb(var(--color-workout))'
// Kaydırmalı modda her kas kendi aralığında yanar: ön figür önce, arka sonra.
const LIT_STEP = 0.025
const LIT_LEN = 0.15

interface LitPathProps {
  d: string
  level: Exclude<MuscleLevel, 0>
  progress: MotionValue<number>
  at: number
}

function LitPath({ d, level, progress, at }: LitPathProps) {
  const opacity = useTransform(progress, [at, at + LIT_LEN], [0, RAMP[level]])
  return <motion.path d={d} fill={WORKOUT} style={{ opacity }} />
}

interface FigureProps {
  parts: readonly BodyPart[]
  viewBox: string
  load: MuscleLoad
  play: boolean
  label: string
  // Arka figür ön figürden sonra yanar.
  offset: number
  progress?: MotionValue<number>
}

function Figure({ parts, viewBox, load, play, label, offset, progress }: FigureProps) {
  const lit = parts
    .map((p) => ({ ...p, level: load[p.slug] ?? 0 }))
    .filter((p): p is BodyPart & { level: Exclude<MuscleLevel, 0> } => p.level > 0)
    // En çok çalışan önce yanar: göz yükün nereye gittiğini sırayla okur.
    .sort((a, b) => b.level - a.level)

  return (
    <figure className="flex flex-col items-center">
      <svg viewBox={viewBox} className="h-auto w-full" aria-hidden>
        {parts.map((p, i) => (
          <path key={`b${i}`} d={p.d} fill={BASE} />
        ))}
        {lit.map((p, i) =>
          progress ? (
            <LitPath
              key={`l${p.slug}`}
              d={p.d}
              level={p.level}
              progress={progress}
              at={offset + i * LIT_STEP}
            />
          ) : (
            <motion.path
              key={`l${p.slug}`}
              d={p.d}
              fill={WORKOUT}
              initial={false}
              animate={{ opacity: play ? RAMP[p.level] : 0 }}
              transition={{ duration: 0.7, delay: play ? offset + i * 0.09 : 0, ease: EASE }}
            />
          ),
        )}
      </svg>
      <figcaption className="text-muted mt-3 text-xs">{label}</figcaption>
    </figure>
  )
}

interface MuscleMapProps {
  load: MuscleLoad
  labels: { front: string; back: string; legend: readonly [string, string, string] }
  progress?: MotionValue<number>
}

export function MuscleMap({ load, labels, progress }: MuscleMapProps) {
  const ref = useRef<HTMLDivElement>(null)
  const seen = useInView(ref, { once: true, amount: 0.4 })
  const reduce = useReducedMotion()
  const play = seen || Boolean(reduce)
  const [none, some, most] = labels.legend

  return (
    <div ref={ref}>
      <div className="grid grid-cols-2 gap-6 px-4">
        <Figure
          parts={BODY_FRONT}
          viewBox="0 0 724 1448"
          load={load}
          play={play}
          label={labels.front}
          offset={0.2}
          progress={progress}
        />
        <Figure
          parts={BODY_BACK}
          viewBox="724 0 724 1448"
          load={load}
          play={play}
          label={labels.back}
          offset={0.6}
          progress={progress}
        />
      </div>
      <div className="text-muted mt-5 flex items-center justify-center gap-5 text-xs">
        <Swatch fill={BASE} label={none} />
        <Swatch fill={`rgb(var(--color-workout) / ${RAMP[2]})`} label={some} />
        <Swatch fill={WORKOUT} label={most} />
      </div>
    </div>
  )
}

function Swatch({ fill, label }: { fill: string; label: string }) {
  return (
    <span className="flex items-center gap-2">
      <span className="size-2.5 rounded-full" style={{ background: fill }} />
      {label}
    </span>
  )
}
