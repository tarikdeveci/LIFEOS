// Yılını planla: yıl özeti ve yıl planı tipleri.
// Tablo: year_reviews (086). Sayılar istemcide hesaplanır (utils/yearReview.ts),
// AI yorumu ve çeyreklere bölme sunucuda (ai-suggest, type: 'year_review', yalnız Pro).
import type { LifeArea } from './planning'

/** year_reviews.stats: yılın dondurulan sayıları. Yapı değişirse version artar. */
export interface YearStats {
  version: 1
  year: number
  /** Sayımın başladığı yerel gün: yılın ilk günü ya da hesabın açıldığı gün. */
  since: string
  /** Sayımın bittiği yerel gün: bugün ya da 31 Aralık. */
  through: string
  tasksDone: number
  focusMinutes: number
  focusSessions: number
  workoutsDone: number
  workoutMinutes: number
  routineCheckins: number
  mealsLogged: number
  goalsDone: number
  /** Görev, odak, antrenman, rutin ya da öğün kaydı olan gün sayısı. */
  activeDays: number
  /** Art arda aktif gün rekoru. */
  longestStreak: number
  /** En çok görevin bittiği ay (1-12); hiç yoksa null. */
  busiestMonth: number | null
  /** En çok görevin bittiği yaşam alanı; alan yoksa null. */
  topArea: LifeArea | null
  /** Aylara göre biten görev sayısı, 12 öğe. */
  monthlyTasks: number[]
  /** Yılın ilk ve son tartısı (kg). */
  weightStart: number | null
  weightEnd: number | null
}

/** AI yorumu (year_reviews.narrative): bir kez üretilir, sonra saklanan döner. */
export interface YearNarrative {
  headline: string
  lines: string[]
  next_year_hint: string
}

export interface YearReview {
  user_id: string
  year: number
  stats: YearStats
  narrative: YearNarrative | null
  created_at: string
  updated_at: string
}

/** Ekrandaki ve paylaşımdaki öne çıkan sayılar; değeri sıfır olan gösterilmez. */
export type YearHighlightKey =
  | 'tasks'
  | 'focusHours'
  | 'workouts'
  | 'routines'
  | 'meals'
  | 'goals'
  | 'activeDays'
  | 'streak'

export interface YearHighlight {
  key: YearHighlightKey
  value: number
}
