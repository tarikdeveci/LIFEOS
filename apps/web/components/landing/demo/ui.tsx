'use client'

import type { ReactNode } from 'react'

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
