'use client'

import { useEffect, useRef, useState } from 'react'
import { motion, useInView, useSpring, useTransform, useReducedMotion } from 'motion/react'
import { calculateWsjf, wsjfToPriorityLabel, type WsjfScores } from '@lifeos/shared'
import type { LandingCopy } from './copy'
import { Figure } from './Figure'
import { Reveal, SectionHeading } from './primitives'

// Başlangıç puanları dört öncelik seviyesini birer kez gösterecek şekilde seçildi;
// sıra, gün kurma sahnesindeki havuzla aynı: vergi, doktor, sunum, dolap.
const INITIAL: WsjfScores[] = [
  { value_score: 4, urgency_score: 5, risk_score: 5, effort_score: 2, friction_score: 2 },
  { value_score: 3, urgency_score: 3, risk_score: 2, effort_score: 3, friction_score: 3 },
  { value_score: 2, urgency_score: 2, risk_score: 3, effort_score: 1, friction_score: 3 },
  { value_score: 2, urgency_score: 1, risk_score: 1, effort_score: 3, friction_score: 3 },
]

const LEVEL_STYLE = {
  critical: 'bg-tint-danger text-danger ring-border',
  high: 'bg-tint-warning text-warning ring-border',
  medium: 'bg-tint-tasks text-accent ring-border',
  low: 'bg-tint-neutral text-muted ring-border',
} as const

type ScoreKey = keyof WsjfScores

// Liste ilk görüldüğünde yanlış sırada (dolap en üstte, vergi en altta) gelir, sonra kendini sıralar.
const ARRIVAL = [3, 1, 2, 0]

export function WsjfPlayground({ copy }: { copy: LandingCopy }) {
  const reduce = useReducedMotion()
  const [scores, setScores] = useState<WsjfScores[]>(INITIAL)
  const [selected, setSelected] = useState(1)

  const listRef = useRef<HTMLUListElement>(null)
  const seen = useInView(listRef, { once: true, amount: 0.6 })
  const [sorted, setSorted] = useState(false)
  useEffect(() => {
    if (!seen) return
    const id = setTimeout(() => setSorted(true), reduce ? 0 : 900)
    return () => clearTimeout(id)
  }, [seen, reduce])

  const scored = scores.map((s, i) => ({ i, score: calculateWsjf(s) }))
  const ranked = sorted
    ? [...scored].sort((a, b) => b.score - a.score || a.i - b.i)
    : ARRIVAL.map((i) => scored[i]!)

  const top: { key: ScoreKey; label: string }[] = [
    { key: 'value_score', label: copy.wsjf_value },
    { key: 'urgency_score', label: copy.wsjf_urgency },
    { key: 'risk_score', label: copy.wsjf_risk },
  ]
  const bottom: { key: ScoreKey; label: string }[] = [
    { key: 'effort_score', label: copy.wsjf_effort },
    { key: 'friction_score', label: copy.wsjf_friction },
  ]
  const cur = scores[selected] ?? INITIAL[0]!

  function set(key: ScoreKey, v: number) {
    setScores((prev) => prev.map((s, i) => (i === selected ? { ...s, [key]: v } : s)))
  }

  return (
    <section id="features" className="relative mx-auto max-w-7xl scroll-mt-24 px-6 py-28">
      <SectionHeading eyebrow={copy.wsjf_eyebrow} title={copy.wsjf_title} desc={copy.wsjf_desc} />

      <div className="mt-10">
        <Figure label="Fig. 2" caption={copy.wsjf_caption}>
          <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
            <Reveal>
              <ul ref={listRef} className="space-y-2.5" aria-live="polite">
                {ranked.map(({ i, score }, rank) => {
                  const level = wsjfToPriorityLabel(score)
                  const isSel = i === selected
                  return (
                    <motion.li
                      key={i}
                      layout={!reduce}
                      initial={false}
                      animate={seen ? { opacity: 1, x: 0 } : { opacity: 0, x: -24 }}
                      transition={{
                        type: 'spring',
                        stiffness: sorted ? 260 : 380,
                        damping: sorted ? 20 : 32,
                        delay: sorted ? 0 : rank * 0.08,
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => setSelected(i)}
                        aria-pressed={isSel}
                        className={`group flex w-full flex-wrap items-center gap-3 rounded-2xl border p-4 text-left transition-colors ${
                          isSel ? 'border-accent bg-tint-tasks' : 'border-border bg-surface hover:border-accent'
                        }`}
                      >
                        <span className="text-muted w-6 font-mono text-sm font-bold">{sorted ? rank + 1 : '?'}</span>
                        <span className="text-primary flex-1 text-sm font-semibold md:text-base">
                          {copy.wsjf_tasks[i]}
                        </span>
                        <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ring-1 ${LEVEL_STYLE[level]}`}>
                          {copy.wsjf_levels[level]}
                        </span>
                        <span className="text-primary w-12 text-right font-mono text-sm font-bold tabular-nums">
                          {score.toFixed(2)}
                        </span>
                      </button>
                    </motion.li>
                  )
                })}
              </ul>
              <p className="text-muted mt-4 text-sm">{copy.wsjf_hint}</p>
            </Reveal>

            <Reveal delay={0.1}>
              <div className="border-border bg-surface shadow-card relative overflow-hidden rounded-3xl border p-6 md:p-8">
                <motion.p
                  key={selected}
                  initial={reduce ? false : { opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="text-primary relative mb-6 text-sm font-semibold"
                >
                  {copy.wsjf_tasks[selected]}
                </motion.p>

                <div className="relative space-y-4">
                  {top.map((f) => (
                    <ScoreSlider
                      key={f.key}
                      label={f.label}
                      value={cur[f.key]}
                      onChange={(v) => set(f.key, v)}
                      tone="up"
                    />
                  ))}
                  <div className="bg-elevated h-px" />
                  {bottom.map((f) => (
                    <ScoreSlider
                      key={f.key}
                      label={f.label}
                      value={cur[f.key]}
                      onChange={(v) => set(f.key, v)}
                      tone="down"
                    />
                  ))}
                </div>

                <div className="border-border relative mt-8 flex items-end justify-between gap-4 border-t pt-6">
                  <div className="text-muted font-mono text-sm leading-relaxed">
                    ({cur.value_score} + {cur.urgency_score} + {cur.risk_score})
                    <br />÷ ({cur.effort_score} + {cur.friction_score})
                  </div>
                  <div className="text-right">
                    <p className="text-muted text-xs tracking-widest uppercase">{copy.wsjf_formula}</p>
                    <AnimatedScore value={calculateWsjf(cur)} />
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </Figure>
      </div>
    </section>
  )
}

function ScoreSlider({
  label,
  value,
  onChange,
  tone,
}: {
  label: string
  value: number
  onChange: (v: number) => void
  tone: 'up' | 'down'
}) {
  const reduce = useReducedMotion()
  return (
    <label className="flex items-center gap-4">
      <span className="text-secondary w-20 text-sm">{label}</span>
      <input
        type="range"
        min={1}
        max={5}
        step={1}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className={`min-h-11 min-w-0 flex-1 cursor-pointer ${tone === 'up' ? 'accent-accent' : 'accent-warning'}`}
      />
      <motion.span
        key={value}
        initial={reduce ? false : { scale: 1.5, opacity: 0.4 }}
        animate={{ scale: 1, opacity: 1 }}
        className="text-primary w-4 text-right font-mono text-sm font-bold"
      >
        {value}
      </motion.span>
    </label>
  )
}

function AnimatedScore({ value }: { value: number }) {
  const reduce = useReducedMotion()
  const spring = useSpring(value, { stiffness: 120, damping: 18 })
  const text = useTransform(spring, (v) => v.toFixed(2))
  useEffect(() => {
    spring.set(value)
  }, [spring, value])
  return (
    <motion.span className="text-primary block font-mono text-5xl font-black tabular-nums">
      {reduce ? value.toFixed(2) : text}
    </motion.span>
  )
}
