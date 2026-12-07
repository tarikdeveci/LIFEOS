'use client'

import { useState } from 'react'
import { motion, type MotionValue } from 'motion/react'
import { Check, ChevronLeft, ChevronRight, CircleArrowRight, Clock, LocateFixed, Play, Plus, Sparkles } from 'lucide-react'
import { formatDuration } from '@lifeos/shared/utils'
import type { Language } from '@/lib/i18n'
import { DEMO_DELAYS, nowState, type DemoBlock, type DemoStrings, type DemoTask } from './dayDemo'
import { BLOCK_COLOR, C, dp } from './ui'

interface PlanViewProps {
  strings: DemoStrings
  lang: Language
  blocks: readonly DemoBlock[]
  nextTask: DemoTask | null
  // Etkileşim yalnız canlı bölümde; hero'da ekran dokunulmaz.
  onShift?: (delay: number) => void
  // Hero'nun imza hareketi: "şu an" kartının telefondan kalkışı (px, translateZ) ve gölgesi.
  lift?: { z: MotionValue<number>; shadow: MotionValue<string> }
}

// Uygulamanın Planlama ekranı (apps/mobile/app/(tabs)/plan): başlık, hafta şeridi, şu an kartı,
// sıradaki görev, program. Alışkanlıklar satırı örnekte yok; program telefona sığsın diye.
export function PlanView({ strings: s, lang, blocks, nextTask, onShift, lift }: PlanViewProps) {
  const now = nowState(blocks, s, lang)
  const [shiftOpen, setShiftOpen] = useState(false)
  const doneCount = blocks.filter((b) => b.completed_at).length
  const ordered = [...blocks].sort((a, b) => a.start_time.localeCompare(b.start_time))

  return (
    <>
      {/* Üst kısım kırpılmaz: kalkan kart telefonun dışına taşabilir. */}
      <div className="shrink-0 [transform-style:preserve-3d]">
        <div className="flex items-start justify-between" style={{ padding: `${dp(10)} ${dp(18)} ${dp(12)}`, borderBottom: `1px solid ${C.border}` }}>
          <div>
            <p style={{ fontSize: dp(23), fontWeight: 700, letterSpacing: '-0.01em', lineHeight: 1.15 }}>{s.plan_title}</p>
            <p style={{ fontSize: dp(12.5), color: C.muted, marginTop: dp(2) }}>{s.date}</p>
          </div>
          <div className="flex items-center" style={{ gap: dp(8) }}>
            <span className="flex items-center justify-center rounded-full" style={{ width: dp(38), height: dp(38), background: C.tintPlan, color: C.plan }}>
              <Sparkles style={{ width: dp(17), height: dp(17) }} />
            </span>
            <span className="flex items-center rounded-full" style={{ height: dp(38), padding: `0 ${dp(16)}`, gap: dp(6), background: C.ink, color: '#fff', fontSize: dp(14), fontWeight: 600 }}>
              <Plus style={{ width: dp(16), height: dp(16) }} />
              {s.add}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between" style={{ padding: `${dp(16)} ${dp(18)} ${dp(6)}`, color: C.secondary }}>
          <span style={{ fontSize: dp(13.5), fontWeight: 600 }}>{s.month}</span>
          <span className="flex" style={{ gap: dp(18) }}>
            <ChevronLeft style={{ width: dp(17), height: dp(17) }} />
            <ChevronRight style={{ width: dp(17), height: dp(17) }} />
          </span>
        </div>

        <div className="grid grid-cols-7" style={{ padding: `0 ${dp(12)}`, gap: dp(4) }}>
          {s.week_days.map((day, i) => {
            const on = i === 6
            return (
              <div key={day} className="flex flex-col items-center" style={{ padding: `${dp(7)} 0 ${dp(6)}`, borderRadius: dp(14), background: on ? C.tintPlan : 'transparent', color: on ? C.plan : C.secondary }}>
                <span style={{ fontSize: dp(12) }}>{day}</span>
                <span style={{ fontSize: dp(15), fontWeight: 700, marginTop: dp(3), color: on ? C.plan : C.primary }}>{s.week_dates[i]}</span>
                <span style={{ width: dp(4), height: dp(4), marginTop: dp(3), borderRadius: dp(2), background: on ? C.plan : 'transparent' }} />
              </div>
            )
          })}
        </div>

        {now.current && (
          <motion.div
            className="overflow-hidden"
            style={{
              margin: `${dp(12)} ${dp(18)} 0`,
              borderRadius: dp(22),
              background: C.surface,
              border: `1px solid ${C.border}`,
              z: lift?.z,
              boxShadow: lift?.shadow ?? '0 2px 12px rgb(23 23 28 / 0.06)',
            }}
          >
            <div style={{ background: C.tintTasks, padding: `${dp(14)} ${dp(14)} ${dp(14)}` }}>
              <div className="flex items-center justify-between" style={{ fontSize: dp(11), color: C.muted }}>
                <span className="flex items-center" style={{ gap: dp(6) }}>
                  <span style={{ width: dp(6), height: dp(6), borderRadius: dp(3), background: C.accent }} />
                  <span style={{ color: C.accent, fontWeight: 700 }}>{s.now_badge}</span>
                  <span>18:54</span>
                </span>
                <LocateFixed style={{ width: dp(15), height: dp(15) }} />
              </div>
              <p style={{ fontSize: dp(19), fontWeight: 700, marginTop: dp(8) }}>{now.current.title}</p>
              <div className="flex items-center justify-between" style={{ marginTop: dp(4), fontSize: dp(12.5) }}>
                <span style={{ color: C.muted }}>{`${now.current.start_time} - ${now.current.end_time}`}</span>
                <span style={{ color: C.accent, fontWeight: 700 }}>{now.label}</span>
              </div>
              <div style={{ height: dp(5), marginTop: dp(10), borderRadius: dp(3), background: 'rgb(91 87 244 / 0.12)' }}>
                <motion.div
                  initial={false}
                  animate={{ width: `${Math.round(now.progress * 100)}%` }}
                  transition={{ duration: 0.6 }}
                  style={{ height: '100%', borderRadius: dp(3), background: C.accent }}
                />
              </div>
              <div className="flex items-center justify-center" style={{ marginTop: dp(12), height: dp(40), gap: dp(8), borderRadius: dp(20), background: C.ink, color: '#fff', fontSize: dp(14), fontWeight: 600 }}>
                <Play style={{ width: dp(13), height: dp(13), fill: '#fff' }} />
                {s.focus}
              </div>
            </div>
            {now.next && (
              <div className="flex items-center" style={{ padding: `${dp(10)} ${dp(14)}`, gap: dp(8), fontSize: dp(12) }}>
                <span style={{ color: C.muted, fontWeight: 600 }}>{s.next}</span>
                <span style={{ width: dp(2.5), height: dp(14), borderRadius: dp(2), background: BLOCK_COLOR[now.next.type] }} />
                <span className="min-w-0 flex-1 truncate" style={{ color: C.secondary, fontWeight: 500 }}>{now.next.title}</span>
                <span style={{ color: C.muted, fontSize: dp(11) }}>{now.nextIn}</span>
              </div>
            )}
          </motion.div>
        )}
      </div>

      {/* Alt kısım kendi içinde kayar (canlı bölümde) ya da kırpılır (hero). */}
      <div
        className={`min-h-0 flex-1 ${onShift ? 'overflow-y-auto' : 'overflow-hidden'}`}
        style={{ borderRadius: `0 0 ${dp(40)} ${dp(40)}`, paddingBottom: dp(100) }}
      >
        <div className="flex items-center" style={{ margin: `${dp(12)} ${dp(18)} 0`, padding: `${dp(10)} ${dp(14)}`, gap: dp(10), borderRadius: dp(16), background: 'rgb(255 255 255 / 0.6)' }}>
          <CircleArrowRight style={{ width: dp(18), height: dp(18), color: C.accent }} />
          <div className="min-w-0 flex-1">
            <p style={{ fontSize: dp(11.5), color: C.muted }}>{s.next_task}</p>
            <p className="truncate" style={{ fontSize: dp(14), fontWeight: 500 }}>{nextTask?.title ?? ''}</p>
          </div>
          <span style={{ fontSize: dp(12), color: C.muted }}>{s.today}</span>
          <ChevronRight style={{ width: dp(14), height: dp(14), color: C.muted }} />
        </div>

        <div style={{ margin: `${dp(12)} ${dp(18)} 0`, padding: dp(14), borderRadius: dp(22), background: C.surface, border: `1px solid ${C.border}` }}>
          <div className="flex items-center justify-between">
            <span style={{ fontSize: dp(16), fontWeight: 700 }}>{s.agenda}</span>
            <span className="flex items-center" style={{ gap: dp(4), fontSize: dp(12), color: C.muted, fontWeight: 600 }}>
              <Check style={{ width: dp(13), height: dp(13) }} />
              {`${doneCount}/${blocks.length}`}
            </span>
          </div>
          <div className="flex items-center" style={{ marginTop: dp(10), gap: dp(8) }}>
            <span className="min-w-0 flex-1" style={{ fontSize: dp(11.5), color: C.muted }}>{s.cap_summary}</span>
            <button
              type="button"
              disabled={!onShift}
              aria-expanded={shiftOpen}
              aria-label={s.shift_title}
              onClick={() => setShiftOpen((v) => !v)}
              className="flex items-center rounded-full"
              style={{
                gap: dp(4),
                padding: `${dp(4)} ${dp(10)}`,
                fontSize: dp(12),
                fontWeight: 600,
                border: `1px solid ${shiftOpen ? C.tintPlan : C.border}`,
                background: shiftOpen ? C.tintPlan : C.bg,
                color: shiftOpen ? C.plan : C.muted,
              }}
            >
              <Clock style={{ width: dp(12), height: dp(12) }} />
              {s.shift_btn}
            </button>
          </div>
          <div style={{ height: dp(5), marginTop: dp(8), borderRadius: dp(3), background: C.tintPlan }}>
            <div style={{ width: '72%', height: '100%', borderRadius: dp(3), background: C.plan }} />
          </div>
          {shiftOpen && onShift && (
            <div className="grid grid-cols-4" style={{ marginTop: dp(10), gap: dp(6) }}>
              {DEMO_DELAYS.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => {
                    setShiftOpen(false)
                    onShift(d)
                  }}
                  style={{ minHeight: dp(40), borderRadius: dp(10), background: C.tintPlan, color: C.plan, fontSize: dp(12), fontWeight: 600 }}
                >
                  +{formatDuration(d, lang)}
                </button>
              ))}
            </div>
          )}

          <ul style={{ marginTop: dp(12) }}>
            {ordered.map((b) => {
              const done = Boolean(b.completed_at)
              return (
                <motion.li key={b.id} layout className="flex items-center" style={{ gap: dp(10), padding: `${dp(7)} 0` }}>
                  <motion.span
                    key={b.start_time}
                    initial={{ color: done ? C.subtle : C.plan }}
                    animate={{ color: done ? C.subtle : C.secondary }}
                    transition={{ duration: 1.2 }}
                    style={{ width: dp(40), fontSize: dp(12), fontVariantNumeric: 'tabular-nums' }}
                  >
                    {b.start_time}
                  </motion.span>
                  <span style={{ width: dp(3), height: dp(22), borderRadius: dp(2), background: BLOCK_COLOR[b.type], opacity: done ? 0.4 : 1 }} />
                  <span
                    className="min-w-0 flex-1 truncate"
                    style={{ fontSize: dp(13.5), fontWeight: 500, color: done ? C.subtle : C.primary, textDecoration: done ? 'line-through' : 'none' }}
                  >
                    {b.title}
                  </span>
                  {done && (
                    <span className="flex items-center justify-center rounded-full" style={{ width: dp(20), height: dp(20), background: C.success, color: '#fff' }}>
                      <Check style={{ width: dp(12), height: dp(12) }} />
                    </span>
                  )}
                </motion.li>
              )
            })}
          </ul>
        </div>
      </div>
    </>
  )
}
