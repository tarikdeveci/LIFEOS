'use client'

import { useEffect, useRef, useState } from 'react'
import { useInView, useReducedMotion } from 'motion/react'
import type { Language } from '@/lib/i18n'
import { getDemoDay, openTasks, shiftDemo, type DemoBlock, type DemoDay } from './demo/dayDemo'
import { PlanView } from './demo/PlanView'
import { TasksView } from './demo/TasksView'
import { Screen, StatusBar, TabBar, Toast, type DemoTab } from './demo/ui'
import { Phone } from './primitives'

// İşaretlenen görevin onay işareti görünsün, sonra satır çıksın (uygulamadaki gibi).
const TICK_MS = 600
const TOAST_MS = 2400
// Telefon görünür olduktan sonra gün bir kez kendiliğinden 15 dakika kayar: düğmeye basmadan
// ne olduğu görülsün. Ziyaretçi önce dokunduysa olmaz.
const AUTO_SHIFT_MS = 1200
const AUTO_SHIFT_MIN = 15

export interface LiveDayState {
  day: DemoDay
  lang: Language
  blocks: readonly DemoBlock[]
  done: ReadonlySet<string>
  ticking: string | null
  tab: DemoTab
  toast: string | null
  changed: boolean
  tick: (id: string) => void
  shift: (delay: number) => void
  setTab: (tab: DemoTab) => void
  reset: () => void
  // Otomatik kaydırma yalnız ziyaretçi henüz dokunmadıysa.
  autoShift: () => void
}

// Örnek bir akşam: Planlama ve Görevler ekranları. Hiçbir şey kaydedilmez; dil değişince
// LandingPage bileşeni key ile yeniden kurar, örnek gün o dilin adlarıyla başlar.
export function useLiveDay(lang: Language): LiveDayState {
  const day = getDemoDay(lang)
  const s = day.strings
  const [blocks, setBlocks] = useState<readonly DemoBlock[]>(day.blocks)
  const [done, setDone] = useState<ReadonlySet<string>>(new Set())
  const [ticking, setTicking] = useState<string | null>(null)
  const [tab, setTabState] = useState<DemoTab>('plan')
  const [toast, setToast] = useState<string | null>(null)
  const timers = useRef<number[]>([])
  const touched = useRef(false)

  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), [])

  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms))
  }

  const runShift = (delay: number) => {
    const out = shiftDemo(blocks, delay)
    setBlocks(out.blocks)
    setToast(out.moved > 0 ? s.shift_done(out.moved) : s.shift_nothing)
    later(() => setToast(null), TOAST_MS)
  }

  return {
    day,
    lang,
    blocks,
    done,
    ticking,
    tab,
    toast,
    changed: done.size > 0 || blocks !== day.blocks,
    tick: (id) => {
      touched.current = true
      setTicking(id)
      later(() => {
        setDone((prev) => new Set(prev).add(id))
        setTicking(null)
      }, TICK_MS)
    },
    shift: (delay) => {
      touched.current = true
      runShift(delay)
    },
    setTab: (next) => {
      touched.current = true
      setTabState(next)
    },
    reset: () => {
      timers.current.forEach((id) => window.clearTimeout(id))
      timers.current = []
      setBlocks(day.blocks)
      setDone(new Set())
      setTicking(null)
      setToast(null)
      setTabState('plan')
    },
    autoShift: () => {
      if (!touched.current) runShift(AUTO_SHIFT_MIN)
    },
  }
}

// Dokunulabilir telefon. Gün bölümünde metnin yanında durur.
export function LiveDayPhone({ state }: { state: LiveDayState }) {
  const { day, lang, blocks, done, ticking, tab, toast } = state
  const s = day.strings
  const ref = useRef<HTMLDivElement>(null)
  const seen = useInView(ref, { once: true, amount: 0.6 })
  const reduce = useReducedMotion()
  const auto = useRef(state.autoShift)
  auto.current = state.autoShift

  useEffect(() => {
    if (!seen || reduce) return
    const id = window.setTimeout(() => auto.current(), AUTO_SHIFT_MS)
    return () => window.clearTimeout(id)
  }, [seen, reduce])

  const open = openTasks(day.tasks, done)

  return (
    <div ref={ref}>
      <Phone>
        <Screen>
          <StatusBar />
          {tab === 'plan' ? (
            <PlanView strings={s} lang={lang} blocks={blocks} nextTask={open[0] ?? null} onShift={state.shift} />
          ) : (
            <TasksView strings={s} open={open} doneCount={done.size} total={day.tasks.length} ticking={ticking} onTick={state.tick} />
          )}
          <Toast message={toast} />
          <TabBar active={tab} labels={{ plan: s.tab_plan, tasks: s.tab_tasks }} onTab={state.setTab} />
        </Screen>
      </Phone>
    </div>
  )
}
