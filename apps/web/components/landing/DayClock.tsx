'use client'

import { useEffect, useState } from 'react'
import { motion } from 'motion/react'
import { fmt, onDayChange, toMin } from './dayTime'

const DAY_START = 7 * 60
const DAY_END = 22 * 60

interface ClockState {
  visible: boolean
  minutes: number
  label: string
}

// Menüde logonun yanında durur, menünün alt çizgisi günün çubuğuna dönüşür. Hero bitince
// görünür, alt bilgiye gelince çekilir. Saat hesabı dayTime.ts'de.
export function DayClock() {
  const [state, setState] = useState<ClockState>({ visible: false, minutes: DAY_START, label: '' })
  const [ticks, setTicks] = useState<number[]>([])

  useEffect(() => {
    setTicks(
      Array.from(document.querySelectorAll<HTMLElement>('[data-clock]')).map((m) => toMin(m.dataset.clock ?? '')),
    )
    return onDayChange(({ minutes, label, inDay }) =>
      setState((s) =>
        s.visible === inDay && Math.floor(s.minutes) === Math.floor(minutes) && s.label === label
          ? s
          : { visible: inDay, minutes, label },
      ),
    )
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
        className="pointer-events-none absolute inset-x-8 -bottom-px h-0.5"
      >
        <div className="bg-primary absolute inset-y-0 left-0" style={{ width: `${Math.max(0, pct(state.minutes))}%` }} />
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
