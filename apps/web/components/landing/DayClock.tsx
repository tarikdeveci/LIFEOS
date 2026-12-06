'use client'

import { useEffect, useState } from 'react'
import { motion } from 'motion/react'

const DAY_START = 7 * 60
const DAY_END = 22 * 60

const toMin = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number)
  return (h ?? 0) * 60 + (m ?? 0)
}
const fmt = (min: number) =>
  `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(Math.floor(min % 60)).padStart(2, '0')}`

interface ClockState {
  visible: boolean
  minutes: number
  label: string
}

// Sayfa tek bir gün: bölüm başlıklarındaki saatler (data-clock) arasında kaydırdıkça saat ilerler.
// Menüde logonun yanında durur, menünün alt çizgisi günün çubuğuna dönüşür. Hero bitince
// görünür, alt bilgiye gelince çekilir.
export function DayClock() {
  const [state, setState] = useState<ClockState>({ visible: false, minutes: DAY_START, label: '' })
  const [ticks, setTicks] = useState<number[]>([])

  useEffect(() => {
    let frame = 0
    const read = () => {
      frame = 0
      const marks = Array.from(document.querySelectorAll<HTMLElement>('[data-clock]'))
      const footer = document.querySelector('footer')
      const vh = window.innerHeight
      const anchor = vh * 0.55
      const tops = marks.map((m) => m.getBoundingClientRect().top)
      const first = tops[0]
      const footerTop = footer?.getBoundingClientRect().top ?? Infinity
      const visible = first !== undefined && first < vh * 0.9 && footerTop > vh * 0.85

      let idx = -1
      tops.forEach((t, i) => {
        if (t <= anchor) idx = i
      })
      const cur = marks[Math.max(idx, 0)]
      const next = marks[idx + 1]
      const curMin = cur ? toMin(cur.dataset.clock ?? '07:00') : DAY_START
      let minutes = curMin
      if (idx >= 0 && next) {
        const span = (tops[idx + 1] ?? 0) - (tops[idx] ?? 0)
        const frac = span > 0 ? Math.min(1, Math.max(0, (anchor - (tops[idx] ?? 0)) / span)) : 0
        minutes = curMin + frac * (toMin(next.dataset.clock ?? '') - curMin)
      }
      const label = cur?.dataset.clockLabel ?? ''
      setState((s) =>
        s.visible === visible && Math.floor(s.minutes) === Math.floor(minutes) && s.label === label
          ? s
          : { visible, minutes, label },
      )
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(read)
    }
    setTicks(
      Array.from(document.querySelectorAll<HTMLElement>('[data-clock]')).map((m) => toMin(m.dataset.clock ?? '')),
    )
    read()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  const pct = (m: number) => ((m - DAY_START) / (DAY_END - DAY_START)) * 100

  return (
    <>
      <motion.span
        aria-hidden
        initial={false}
        animate={{ opacity: state.visible ? 1 : 0, x: state.visible ? 0 : -6 }}
        transition={{ duration: 0.3 }}
        className="pointer-events-none hidden items-baseline gap-2 font-mono sm:inline-flex"
      >
        <span className="text-primary text-sm font-bold tabular-nums">{fmt(state.minutes)}</span>
        <span className="text-muted hidden text-xs lg:inline">{state.label}</span>
      </motion.span>
      <motion.div
        aria-hidden
        initial={false}
        animate={{ opacity: state.visible ? 1 : 0 }}
        transition={{ duration: 0.3 }}
        className="pointer-events-none absolute inset-x-0 -bottom-px h-0.5"
      >
        <div className="bg-primary absolute inset-y-0 left-0" style={{ width: `${pct(state.minutes)}%` }} />
        {ticks.map((t) => (
          <span
            key={t}
            className={`absolute -top-0.5 h-1.5 w-0.5 ${t <= state.minutes ? 'bg-primary' : 'bg-muted'}`}
            style={{ left: `${pct(t)}%` }}
          />
        ))}
      </motion.div>
    </>
  )
}
