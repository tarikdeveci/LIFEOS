'use client'

import { useEffect, useRef, useState } from 'react'
import type { Language } from '@/lib/i18n'
import type { LandingCopy } from './copy'
import { getDemoDay, openTasks, shiftDemo, type DemoBlock } from './demo/dayDemo'
import { PlanView } from './demo/PlanView'
import { TasksView } from './demo/TasksView'
import { Screen, StatusBar, TabBar, Toast, type DemoTab } from './demo/ui'
import { Phone, Reveal } from './primitives'

interface LiveDayProps {
  copy: LandingCopy
  lang: Language
}

// İşaretlenen görevin onay işareti görünsün, sonra satır çıksın (uygulamadaki gibi).
const TICK_MS = 600
const TOAST_MS = 2400

// Dokunulabilir telefon: uygulamanın Planlama ve Görevler ekranları örnek bir akşamla.
// Hiçbir şey kaydedilmez; sayfa yenilenince gün baştan başlar. Dil değişince LandingPage
// bileşeni key ile yeniden kurar, örnek gün o dilin adlarıyla başlar.
export function LiveDay({ copy, lang }: LiveDayProps) {
  const day = getDemoDay(lang)
  const s = day.strings
  const [blocks, setBlocks] = useState<readonly DemoBlock[]>(day.blocks)
  const [done, setDone] = useState<ReadonlySet<string>>(new Set())
  const [ticking, setTicking] = useState<string | null>(null)
  const [tab, setTab] = useState<DemoTab>('tasks')
  const [toast, setToast] = useState<string | null>(null)
  const timers = useRef<number[]>([])

  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), [])

  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms))
  }

  const tick = (id: string) => {
    setTicking(id)
    later(() => {
      setDone((prev) => new Set(prev).add(id))
      setTicking(null)
    }, TICK_MS)
  }

  const shift = (delay: number) => {
    const out = shiftDemo(blocks, delay)
    setBlocks(out.blocks)
    setToast(out.moved > 0 ? s.shift_done(out.moved) : s.shift_nothing)
    later(() => setToast(null), TOAST_MS)
  }

  const reset = () => {
    timers.current.forEach((id) => window.clearTimeout(id))
    timers.current = []
    setBlocks(day.blocks)
    setDone(new Set())
    setTicking(null)
    setToast(null)
    setTab('tasks')
  }

  const open = openTasks(day.tasks, done)
  const changed = done.size > 0 || blocks !== day.blocks

  return (
    <section id="demo" className="scroll-mt-20 px-6 py-32 md:py-44">
      <div className="mx-auto grid max-w-6xl items-center gap-16 lg:grid-cols-[1fr_minmax(0,340px)] lg:gap-24">
        <div>
          <h2 className="font-display text-primary max-w-xl text-balance text-[clamp(2.25rem,4.4vw,3.75rem)] font-semibold leading-[1.05] tracking-[-0.025em]">
            {copy.demo_title}
          </h2>
          <p className="text-secondary mt-6 max-w-md text-pretty text-lg leading-relaxed">{copy.demo_desc}</p>
          <p className="text-muted mt-6 text-sm">{copy.demo_note}</p>
          <button
            type="button"
            onClick={reset}
            disabled={!changed}
            className="text-primary mt-8 inline-flex min-h-12 items-center justify-center rounded-full px-7 text-[15px] font-semibold ring-1 ring-white/15 transition-[box-shadow,opacity] duration-300 hover:ring-white/35 disabled:opacity-40 disabled:hover:ring-white/15"
          >
            {copy.demo_reset}
          </button>
        </div>

        <Reveal className="mx-auto w-full max-w-[320px]">
          <Phone>
            <Screen>
              <StatusBar />
              {tab === 'plan' ? (
                <PlanView strings={s} lang={lang} blocks={blocks} nextTask={open[0] ?? null} onShift={shift} />
              ) : (
                <TasksView strings={s} open={open} doneCount={done.size} total={day.tasks.length} ticking={ticking} onTick={tick} />
              )}
              <Toast message={toast} />
              <TabBar active={tab} labels={{ plan: s.tab_plan, tasks: s.tab_tasks }} onTab={setTab} />
            </Screen>
          </Phone>
        </Reveal>
      </div>
    </section>
  )
}
