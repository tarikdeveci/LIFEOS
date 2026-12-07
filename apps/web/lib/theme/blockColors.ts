import type { BlockType, WorkoutCategory, WorkoutStatus } from '@lifeos/shared'

// Web renkleri tema degiskenlerinden gelir; acik ve koyu temada kendiliginden doner.
// Eslesme mobildeki planning ekraniyla aynidir (apps/mobile/src/theme/tokens.ts).
const v = (name: string) => `rgb(var(--color-${name}))`

export const BLOCK_COLORS: Record<BlockType, string> = {
  task: v('accent'),
  focus: v('accent'),
  routine: v('plan'),
  meal: v('success'),
  workout: v('workout'),
  break: v('muted'),
}

export const WORKOUT_CATEGORY_COLORS: Record<WorkoutCategory, string> = {
  strength: v('workout'),
  cardio: v('plan'),
  flexibility: v('success'),
  mobility: v('accent'),
}

// Mobil Gecmis sekmesindeki durum renkleriyle ayni.
export const WORKOUT_STATUS_COLORS: Record<WorkoutStatus, string> = {
  completed: v('success'),
  in_progress: v('workout'),
  planned: v('workout'),
  skipped: v('warning'),
}

/** Bir blogun rengi: kullanicinin sectigi renk (hex) varsa o, yoksa turun tema rengi. */
export function blockColor(type: BlockType, custom?: string | null): string {
  return custom ?? BLOCK_COLORS[type]
}

/** Rengin acik zemini. Hex ve rgb(var(...)) degerlerinin ikisiyle de calisir. */
export function tintOf(color: string, percent = 14): string {
  return `color-mix(in srgb, ${color} ${percent}%, transparent)`
}
