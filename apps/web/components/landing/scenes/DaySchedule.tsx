'use client'

import { useEffect, useRef, useState } from 'react'
import { Check } from 'lucide-react'
import { motion, useInView, useReducedMotion } from 'motion/react'
import { formatDuration } from '@lifeos/shared/utils'
import type { Language } from '@/lib/i18n'
import {
  DEMO_DELAYS,
  getDemoDay,
  nowState,
  shiftDemo,
  type DemoBlock,
  type DemoBlockType,
  type DemoDay,
} from '../demo/dayDemo'
import { EASE } from '../primitives'

const TOAST_MS = 2400
// Kart görünür olduktan sonra gün bir kez kendiliğinden 15 dakika kayar: düğmeye basmadan
// ne olduğu görülsün. Ziyaretçi önce dokunduysa olmaz.
const AUTO_SHIFT_MS = 1200
const AUTO_SHIFT_MIN = 15
const DONE_AT = '2026-12-06T00:00:00Z'

// Blok türünün uygulamadaki alan rengi: yalnız şerit olarak.
const STRIPE: Record<DemoBlockType, string> = {
  task: '--color-accent',
  meal: '--color-success',
  workout: '--color-workout',
  routine: '--color-plan',
}

export interface LiveDayState {
  day: DemoDay
  lang: Language
  blocks: readonly DemoBlock[]
  toast: string | null
  changed: boolean
  toggle: (id: string) => void
  shift: (delay: number) => void
  reset: () => void
  // Otomatik kaydırma yalnız ziyaretçi henüz dokunmadıysa.
  autoShift: () => void
}

// Örnek bir akşam. Hiçbir şey kaydedilmez; dil değişince LandingPage key ile yeniden kurar.
export function useLiveDay(lang: Language): LiveDayState {
  const day = getDemoDay(lang)
  const s = day.strings
  const [blocks, setBlocks] = useState<readonly DemoBlock[]>(day.blocks)
  const [toast, setToast] = useState<string | null>(null)
  const timers = useRef<number[]>([])
  const touched = useRef(false)

  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), [])

  const runShift = (delay: number) => {
    const out = shiftDemo(blocks, delay)
    setBlocks(out.blocks)
    setToast(out.moved > 0 ? s.shift_done(out.moved) : s.shift_nothing)
    timers.current.push(window.setTimeout(() => setToast(null), TOAST_MS))
  }

  return {
    day,
    lang,
    blocks,
    toast,
    changed: blocks !== day.blocks,
    toggle: (id) => {
      touched.current = true
      setBlocks((prev) =>
        prev.map((b) =>
          b.id === id ? { ...b, completed_at: b.completed_at ? null : DONE_AT } : b,
        ),
      )
    },
    shift: (delay) => {
      touched.current = true
      runShift(delay)
    },
    reset: () => {
      timers.current.forEach((id) => window.clearTimeout(id))
      timers.current = []
      setBlocks(day.blocks)
      setToast(null)
    },
    autoShift: () => {
      if (!touched.current) runShift(AUTO_SHIFT_MIN)
    },
  }
}

interface RowProps {
  block: DemoBlock
  moved: boolean
  current: boolean
  label: string
  reduce: boolean
  onToggle: () => void
}

function Row({ block, moved, current, label, reduce, onToggle }: RowProps) {
  const done = Boolean(block.completed_at)
  return (
    <li>
      <button
        type="button"
        onClick={onToggle}
        aria-pressed={done}
        className="flex min-h-12 w-full items-center gap-3 rounded-2xl px-3 text-left transition-colors duration-300 hover:bg-white/[0.04]"
        style={current ? { background: 'rgb(var(--color-plan) / 0.12)' } : undefined}
      >
        <motion.span
          key={block.start_time}
          initial={reduce ? false : { opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: EASE }}
          className={`w-11 shrink-0 text-sm tabular-nums ${moved ? 'text-plan font-semibold' : 'text-muted'}`}
        >
          {block.start_time.slice(0, 5)}
        </motion.span>
        <span
          aria-hidden
          className="h-6 w-1 shrink-0 rounded-full"
          style={{ background: `rgb(var(${STRIPE[block.type]}) / ${done ? 0.35 : 1})` }}
        />
        <span className="min-w-0 flex-1">
          <span
            className={`block truncate text-[15px] ${done ? 'text-muted line-through' : current ? 'text-primary font-semibold' : 'text-secondary'}`}
          >
            {block.title}
          </span>
          {current && <span className="text-plan block text-xs">{label}</span>}
        </span>
        <span
          aria-hidden
          className={`grid size-6 shrink-0 place-items-center rounded-full transition-colors duration-300 ${done ? 'bg-success/20 text-success' : 'ring-1 ring-white/15'}`}
        >
          {done && <Check className="size-3.5" strokeWidth={3} />}
        </span>
      </button>
    </li>
  )
}

// Gün bölümünün görseli: hero'daki Planlama ekranıyla aynı gün, telefon yerine kodla çizilmiş program.
// Blok satırları dokununca biter; "Geciktim" uygulamanın kuralıyla günün kalanını kaydırır.
// settled verilirse (sabit sahne) otomatik kaydırma görünürlük yerine sahne oturunca tetiklenir:
// üst üste duran gizli sahneler IntersectionObserver'ı erken tetikler.
interface DayScheduleProps {
  state: LiveDayState
  settled?: boolean
}

export function DaySchedule({ state, settled }: DayScheduleProps) {
  const { day, lang, blocks, toast } = state
  const s = day.strings
  const ref = useRef<HTMLDivElement>(null)
  const seen = useInView(ref, { once: true, amount: 0.6 })
  const reduce = Boolean(useReducedMotion())
  const [open, setOpen] = useState(false)
  const auto = useRef(state.autoShift)
  auto.current = state.autoShift

  const ready = settled ?? seen
  const fired = useRef(false)
  useEffect(() => {
    if (!ready || reduce || fired.current) return
    const id = window.setTimeout(() => {
      fired.current = true
      auto.current()
    }, AUTO_SHIFT_MS)
    return () => window.clearTimeout(id)
  }, [ready, reduce])

  const now = nowState(blocks, s, lang)
  const doneCount = blocks.filter((b) => b.completed_at).length
  const original = new Map(day.blocks.map((b) => [b.id, b.start_time]))

  return (
    <div ref={ref} className="bg-surface rounded-3xl p-6 ring-1 ring-white/[0.06]">
      <div className="flex items-baseline justify-between gap-4">
        <p className="text-primary text-sm font-semibold">
          {s.agenda} <span className="text-muted font-normal">· {s.date}</span>
        </p>
        <p className="text-muted inline-flex items-center gap-1 text-xs tabular-nums">
          <Check className="text-success size-3.5" aria-hidden />
          {doneCount}/{blocks.length}
        </p>
      </div>

      <ol className="mt-5 space-y-1">
        {blocks.map((b) => (
          <Row
            key={b.id}
            block={b}
            moved={original.get(b.id) !== b.start_time}
            current={now.current?.id === b.id}
            label={now.label}
            reduce={reduce}
            onToggle={() => state.toggle(b.id)}
          />
        ))}
      </ol>

      <div className="mt-5 border-t border-white/[0.06] pt-4">
        <div className="flex items-center justify-between gap-3">
          <p className="text-muted text-xs">{s.cap_summary}</p>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            className="bg-elevated text-primary min-h-11 shrink-0 rounded-full px-4 text-sm font-medium transition-colors duration-300 hover:bg-white/10"
          >
            {s.shift_btn}
          </button>
        </div>
        {open && (
          <div className="mt-3 flex flex-wrap justify-end gap-2">
            {DEMO_DELAYS.map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => {
                  state.shift(d)
                  setOpen(false)
                }}
                className="text-secondary hover:text-primary min-h-11 rounded-full px-4 text-sm ring-1 ring-white/10 transition-colors duration-300 hover:bg-white/[0.06]"
              >
                +{formatDuration(d, lang)}
              </button>
            ))}
          </div>
        )}
        <p aria-live="polite" className="text-plan mt-2 min-h-5 text-right text-xs">
          {toast}
        </p>
      </div>
    </div>
  )
}
