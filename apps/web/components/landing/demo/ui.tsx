'use client'

import type { CSSProperties, ReactNode } from 'react'
import { CalendarDays, CircleCheck, Dumbbell, House, UtensilsCrossed } from 'lucide-react'

// Telefon ekranı uygulamanın açık temasıyla çizilir: değerler globals.css :root (mobil tokens.ts light).
// Sayfa koyu tema olduğu için Tailwind renk sınıfları burada kullanılmaz.
export const C = {
  bg: '#f3f3f5',
  surface: '#ffffff',
  border: '#e2e2e7',
  primary: '#17171c',
  secondary: '#41414a',
  muted: '#66666f',
  subtle: '#8e8e97',
  ink: '#17171c',
  accent: '#5b57f4',
  plan: '#1b75a2',
  success: '#1b7e3e',
  workout: '#b54e18',
  warning: '#966200',
  tintTasks: '#f1f3fe',
  tintPlan: '#e9f6fe',
  tintNeutral: '#ededf0',
} as const

export const BLOCK_COLOR = { task: C.accent, meal: C.success, workout: C.workout, routine: C.plan } as const

// Ekran 360 dp genişliğinde bir telefon; 1 dp = ekran genişliğinin 1/360'ı (cqw, kapsayıcı genişliği).
export const dp = (n: number) => `${((n * 100) / 360).toFixed(3)}cqw`

// Uygulamanın yazısı Android'de Roboto; landing'in Funnel Display'i telefonun içine girmez.
const SCREEN_FONT = 'Roboto, "Segoe UI", system-ui, -apple-system, sans-serif'

interface ScreenProps {
  children: ReactNode
  className?: string
}

// Ekran kökü: kapsayıcı sorgusu için genişlik, 3B için preserve-3d (kaldırılan kart telefondan çıkabilsin).
export function Screen({ children, className = '' }: ScreenProps) {
  return (
    <div
      className={`absolute inset-0 flex flex-col rounded-[12%/5.4%] [container-type:inline-size] [transform-style:preserve-3d] ${className}`}
      style={{ background: C.bg, color: C.primary, fontFamily: SCREEN_FONT }}
    >
      {children}
    </div>
  )
}

export function StatusBar() {
  return (
    <div className="flex shrink-0 items-center justify-between" style={{ height: dp(26), padding: `0 ${dp(16)}`, fontSize: dp(12.5), fontWeight: 500 }}>
      <span>18:54</span>
      <span aria-hidden className="flex items-end" style={{ gap: dp(2) }}>
        {[5, 7, 9, 11].map((h) => (
          <span key={h} style={{ width: dp(2.6), height: dp(h), background: C.primary, borderRadius: dp(1) }} />
        ))}
        <span style={{ width: dp(20), height: dp(10), marginLeft: dp(6), borderRadius: dp(3), background: C.primary }} />
      </span>
    </div>
  )
}

export type DemoTab = 'plan' | 'tasks'

interface TabBarProps {
  active: DemoTab
  labels: Record<DemoTab, string>
  onTab?: (tab: DemoTab) => void
}

// Uygulamanın yüzen alt sekme çubuğu. Örnekte yalnız Planlama ve Görevler çalışır, diğerleri süs.
export function TabBar({ active, labels, onTab }: TabBarProps) {
  const icon = { width: dp(21), height: dp(21), strokeWidth: 1.8 }
  const item = (tab: DemoTab | null, node: ReactNode) => {
    const on = tab === active
    const style: CSSProperties = {
      width: dp(56),
      height: dp(44),
      borderRadius: dp(22),
      background: on ? (tab === 'tasks' ? C.tintTasks : C.tintPlan) : 'transparent',
      color: on ? (tab === 'tasks' ? C.accent : C.plan) : C.secondary,
    }
    if (!tab || !onTab) return <span aria-hidden className="flex items-center justify-center" style={style}>{node}</span>
    return (
      <button type="button" aria-label={labels[tab]} aria-pressed={on} onClick={() => onTab(tab)} className="flex items-center justify-center" style={style}>
        {node}
      </button>
    )
  }
  return (
    <div
      className="absolute flex items-center justify-around"
      style={{
        left: dp(18),
        right: dp(18),
        bottom: dp(26),
        height: dp(56),
        borderRadius: dp(28),
        background: C.surface,
        boxShadow: '0 10px 30px -8px rgb(23 23 28 / 0.25)',
      }}
    >
      {item(null, <House style={icon} />)}
      {item('plan', <CalendarDays style={icon} />)}
      {item('tasks', <CircleCheck style={icon} />)}
      {item(null, <UtensilsCrossed style={icon} />)}
      {item(null, <Dumbbell style={icon} />)}
    </div>
  )
}

// Uygulamadaki kısa bilgi notu: alt çubuğun üstünde koyu hap.
export function Toast({ message }: { message: string | null }) {
  if (!message) return null
  return (
    <div
      role="status"
      className="absolute left-1/2 -translate-x-1/2 whitespace-nowrap"
      style={{ bottom: dp(94), padding: `${dp(9)} ${dp(16)}`, borderRadius: dp(20), background: C.ink, color: '#fff', fontSize: dp(13), fontWeight: 500 }}
    >
      {message}
    </div>
  )
}
