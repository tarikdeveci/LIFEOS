'use client'

import { AnimatePresence, motion } from 'motion/react'
import { ArrowUpDown, Check, ChevronRight, EyeOff, Lightbulb, Plus } from 'lucide-react'
import type { DemoStrings, DemoTask } from './dayDemo'
import { C, dp } from './ui'

interface TasksViewProps {
  strings: DemoStrings
  open: readonly DemoTask[]
  doneCount: number
  total: number
  // İşaretlenen ama henüz gizlenmemiş görev: onay işareti görünür, sonra satır çıkar.
  ticking: string | null
  onTick: (id: string) => void
}

// Uygulamanın Görevler ekranı: Bugün filtresi, öncelik sırası, tamamlananlar gizli.
export function TasksView({ strings: s, open, doneCount, total, ticking, onTick }: TasksViewProps) {
  const stats = [
    [s.stat_open, open.length],
    [s.stat_done, doneCount],
    [s.stat_total, total],
  ] as const

  return (
    <div className="min-h-0 flex-1 overflow-y-auto" style={{ paddingBottom: dp(100) }}>
      <div className="flex items-center justify-between" style={{ padding: `${dp(12)} ${dp(18)} ${dp(8)}` }}>
        <p style={{ fontSize: dp(23), fontWeight: 700, letterSpacing: '-0.01em' }}>{s.tasks_title}</p>
        <div className="flex items-center" style={{ gap: dp(8) }}>
          <span className="flex items-center justify-center rounded-full" style={{ width: dp(38), height: dp(38), border: `1px solid ${C.border}`, color: C.accent }}>
            <Lightbulb style={{ width: dp(16), height: dp(16) }} />
          </span>
          <span className="flex items-center rounded-full" style={{ height: dp(38), padding: `0 ${dp(14)}`, gap: dp(6), background: C.ink, color: '#fff', fontSize: dp(13.5), fontWeight: 600 }}>
            <Plus style={{ width: dp(15), height: dp(15) }} />
            {s.new_task}
          </span>
        </div>
      </div>

      <div className="flex overflow-hidden" style={{ padding: `0 ${dp(18)}`, gap: dp(7) }}>
        {s.filters.map((f, i) => (
          <span
            key={f}
            className="shrink-0 rounded-full"
            style={{
              padding: `${dp(6)} ${dp(12)}`,
              fontSize: dp(12.5),
              border: `1px solid ${i === 0 ? C.tintTasks : C.border}`,
              background: i === 0 ? C.tintTasks : 'transparent',
              color: i === 0 ? C.accent : C.primary,
              fontWeight: 500,
            }}
          >
            {f}
          </span>
        ))}
      </div>

      <div className="flex items-center justify-between" style={{ padding: `${dp(10)} ${dp(18)} ${dp(10)}`, fontSize: dp(11.5) }}>
        <span className="flex items-center rounded-full" style={{ gap: dp(6), padding: `${dp(5)} ${dp(10)}`, background: C.tintTasks, color: C.accent }}>
          <EyeOff style={{ width: dp(13), height: dp(13) }} />
          {s.hidden_done}
        </span>
        <span className="flex items-center rounded-full" style={{ gap: dp(5), padding: `${dp(5)} ${dp(10)}`, border: `1px solid ${C.border}`, color: C.secondary }}>
          {s.sort}
          <ArrowUpDown style={{ width: dp(12), height: dp(12) }} />
        </span>
      </div>

      <div className="grid grid-cols-3" style={{ padding: `0 ${dp(18)}`, gap: dp(10), borderTop: `1px solid ${C.border}`, paddingTop: dp(10) }}>
        {stats.map(([label, value]) => (
          <div key={label} style={{ padding: `${dp(9)} ${dp(11)}`, borderRadius: dp(14), border: `1px solid ${C.border}` }}>
            <p style={{ fontSize: dp(10.5), color: C.muted }}>{label}</p>
            <motion.p key={value} initial={{ opacity: 0.3 }} animate={{ opacity: 1 }} style={{ fontSize: dp(18), fontWeight: 700, marginTop: dp(3) }}>
              {value}
            </motion.p>
          </div>
        ))}
      </div>

      <ul className="flex flex-col" style={{ padding: `${dp(10)} ${dp(18)} 0`, gap: dp(9) }}>
        <AnimatePresence initial={false}>
          {open.map((task) => {
            const checked = ticking === task.id
            return (
              <motion.li
                key={task.id}
                layout
                exit={{ opacity: 0, x: -24, transition: { duration: 0.3 } }}
                transition={{ layout: { duration: 0.45, ease: [0.16, 1, 0.3, 1] } }}
                className="flex items-center"
                style={{ gap: dp(10), padding: `${dp(12)} ${dp(12)}`, borderRadius: dp(18), background: C.surface }}
              >
                <button
                  type="button"
                  aria-label={`${s.done_label}: ${task.title}`}
                  aria-pressed={checked}
                  disabled={ticking !== null}
                  onClick={() => onTick(task.id)}
                  className="flex shrink-0 items-center justify-center rounded-full"
                  style={{
                    width: dp(24),
                    height: dp(24),
                    border: `1.5px solid ${checked ? C.accent : C.border}`,
                    background: checked ? C.accent : 'transparent',
                    color: '#fff',
                  }}
                >
                  {checked && <Check style={{ width: dp(14), height: dp(14) }} />}
                </button>
                <div className="min-w-0 flex-1">
                  <p className="truncate" style={{ fontSize: dp(14.5), fontWeight: 500, color: checked ? C.subtle : C.primary, textDecoration: checked ? 'line-through' : 'none' }}>
                    {task.title}
                  </p>
                  <p className="flex items-center" style={{ gap: dp(8), marginTop: dp(5), fontSize: dp(11), color: C.muted }}>
                    <span style={{ padding: `${dp(2)} ${dp(7)}`, borderRadius: dp(8), background: C.tintNeutral, color: C.secondary, fontWeight: 600 }}>{s.status_planned}</span>
                    <span>{s.minutes(task.minutes)}</span>
                    <span>{s.priority[task.priority]}</span>
                  </p>
                </div>
                <ChevronRight style={{ width: dp(15), height: dp(15), color: C.subtle }} />
              </motion.li>
            )
          })}
        </AnimatePresence>
      </ul>
    </div>
  )
}
