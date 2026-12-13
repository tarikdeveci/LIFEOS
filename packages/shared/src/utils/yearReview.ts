// Yılını planla: saf fonksiyonlar. Veri dışarıdan gelir (supabase/yearReview.ts),
// burada süzülür ve sayılır; node testleri her dalı kapsar.
import type { CreateGoalInput } from '../types/goal'
import type { LifeArea } from '../types/planning'
import type { YearHighlight, YearHighlightKey, YearNarrative, YearStats } from '../types/yearReview'
import { calendarDateInTimeZone, daysBetween, shiftIsoDate } from './date'

/** En çok yıl hedefi. */
export const MAX_YEAR_GOALS = 3
/** Bu günden kısa sayımda "ilk X haftan" sürümü gösterilir. */
export const SHORT_YEAR_DAYS = 60

export interface YearStatsInput {
  year: number
  /** Kullanıcının yerel bugünü. */
  today: string
  /** Hesabın açıldığı yerel gün. */
  accountStart: string
  timeZone: string
  doneTasks: Array<{ completed_at: string | null; area: LifeArea | null }>
  focus: Array<{ started_at: string; minutes: number }>
  workouts: Array<{ date: string; duration_minutes: number | null }>
  routineDays: string[]
  mealDays: string[]
  goalsDone: number
  weights: Array<{ date: string; weight_kg: number }>
}

/** Sayımın yerel gün aralığı: yıl başı ya da hesap açılışı, bugün ya da yıl sonu. */
export function yearRange(year: number, today: string, accountStart: string): { since: string; through: string } {
  const first = `${year}-01-01`
  const last = `${year}-12-31`
  const since = accountStart > first ? accountStart : first
  const through = today < last ? today : last
  return { since, through }
}

function safeDay(iso: string, timeZone: string): string | null {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return null
  try { return calendarDateInTimeZone(date, timeZone) } catch { return iso.slice(0, 10) }
}

function longestRun(days: Set<string>): number {
  let best = 0
  for (const day of days) {
    if (days.has(shiftIsoDate(day, -1))) continue
    let run = 1
    while (days.has(shiftIsoDate(day, run))) run++
    if (run > best) best = run
  }
  return best
}

function argMax<K>(counts: Map<K, number>): K | null {
  let best: K | null = null
  let max = 0
  for (const [key, n] of counts) if (n > max) { max = n; best = key }
  return best
}

export function computeYearStats(input: YearStatsInput): YearStats {
  const { year, timeZone } = input
  const { since, through } = yearRange(year, input.today, input.accountStart)
  const inYear = (day: string | null): day is string => day != null && day >= since && day <= through
  const active = new Set<string>()

  const monthlyTasks = Array.from({ length: 12 }, () => 0)
  const areas = new Map<LifeArea, number>()
  let tasksDone = 0
  for (const task of input.doneTasks) {
    const day = task.completed_at ? safeDay(task.completed_at, timeZone) : null
    if (!inYear(day)) continue
    tasksDone++
    active.add(day)
    const month = Number(day.slice(5, 7)) - 1
    monthlyTasks[month] = (monthlyTasks[month] ?? 0) + 1
    if (task.area) areas.set(task.area, (areas.get(task.area) ?? 0) + 1)
  }

  let focusMinutes = 0
  let focusSessions = 0
  for (const session of input.focus) {
    const day = safeDay(session.started_at, timeZone)
    if (!inYear(day)) continue
    focusSessions++
    focusMinutes += Math.max(0, session.minutes)
    active.add(day)
  }

  let workoutsDone = 0
  let workoutMinutes = 0
  for (const workout of input.workouts) {
    if (!inYear(workout.date)) continue
    workoutsDone++
    workoutMinutes += Math.max(0, workout.duration_minutes ?? 0)
    active.add(workout.date)
  }

  const routineDays = input.routineDays.filter(inYear)
  routineDays.forEach((day) => active.add(day))
  const mealDays = input.mealDays.filter(inYear)
  mealDays.forEach((day) => active.add(day))

  const weights = input.weights.filter((w) => inYear(w.date)).sort((a, b) => a.date.localeCompare(b.date))
  const maxMonth = Math.max(...monthlyTasks)

  return {
    version: 1,
    year,
    since,
    through,
    tasksDone,
    focusMinutes,
    focusSessions,
    workoutsDone,
    workoutMinutes,
    routineCheckins: routineDays.length,
    mealsLogged: mealDays.length,
    goalsDone: input.goalsDone,
    activeDays: active.size,
    longestStreak: longestRun(active),
    busiestMonth: maxMonth > 0 ? monthlyTasks.indexOf(maxMonth) + 1 : null,
    topArea: argMax(areas),
    monthlyTasks,
    weightStart: weights[0]?.weight_kg ?? null,
    weightEnd: weights.length > 1 ? weights.at(-1)?.weight_kg ?? null : null,
  }
}

/** Sayılan gün sayısı (iki uç dahil). */
export function yearSpanDays(stats: Pick<YearStats, 'since' | 'through'>): number {
  return Math.max(1, daysBetween(stats.since, stats.through) + 1)
}

/** Yeni hesap: tam yıl yerine "ilk X haftan" gösterilir. */
export function isShortYear(stats: Pick<YearStats, 'since' | 'through'>): boolean {
  return yearSpanDays(stats) < SHORT_YEAR_DAYS
}

export function yearSpanWeeks(stats: Pick<YearStats, 'since' | 'through'>): number {
  return Math.max(1, Math.ceil(yearSpanDays(stats) / 7))
}

/** Öne çıkan sayılar, ekran ve paylaşım sırasıyla. Sıfırlar düşer: boş kart gösterilmez. */
export function yearHighlights(stats: YearStats): YearHighlight[] {
  const all: YearHighlight[] = [
    { key: 'tasks', value: stats.tasksDone },
    { key: 'focusHours', value: Math.round(stats.focusMinutes / 60) },
    { key: 'workouts', value: stats.workoutsDone },
    { key: 'activeDays', value: stats.activeDays },
    { key: 'streak', value: stats.longestStreak > 1 ? stats.longestStreak : 0 },
    { key: 'routines', value: stats.routineCheckins },
    { key: 'meals', value: stats.mealsLogged },
    { key: 'goals', value: stats.goalsDone },
  ]
  return all.filter((h) => h.value > 0)
}

export interface YearShareCopy {
  /** "{year} yılım LifeOS'ta" gibi; {year} yerine yıl gelir. */
  titleYear: string
  /** "LifeOS'ta ilk {weeks} haftam" gibi; {weeks} yerine hafta gelir. */
  titleShort: string
  /** Tek hafta için ("ilk haftam"); yoksa titleShort kullanılır. */
  titleShortOne?: string
  /** Her satırda {n} yerine sayı gelir. */
  lines: Record<YearHighlightKey, string>
  /** Varsa en alta eklenir (ör. "{year} için 3 hedefim var."). */
  goalsLine?: string
  footer: string
}

function shareTitle(stats: YearStats, copy: YearShareCopy): string {
  if (!isShortYear(stats)) return copy.titleYear.replace('{year}', String(stats.year))
  const weeks = yearSpanWeeks(stats)
  return weeks === 1 && copy.titleShortOne
    ? copy.titleShortOne
    : copy.titleShort.replace('{weeks}', String(weeks))
}

function goalsShareLine(copy: YearShareCopy, planGoals: number, planYear: number): string | null {
  if (planGoals <= 0 || !copy.goalsLine) return null
  return copy.goalsLine.replace('{n}', String(planGoals)).replace('{year}', String(planYear))
}

/**
 * Paylaşılan metin. Görsel paylaşım kartı da aynı veriyi kullanır (yearShareCard): başlık ve
 * satırlar buradan gelir. Kilo değişimi kasıtlı olarak paylaşıma girmez (kişisel veri).
 */
export function formatYearShare(stats: YearStats, copy: YearShareCopy, planGoals = 0, planYear = stats.year + 1): string {
  const lines = yearHighlights(stats).slice(0, 5).map((h) => `• ${copy.lines[h.key].replace('{n}', String(h.value))}`)
  const out = [shareTitle(stats, copy), '', ...lines]
  const goals = goalsShareLine(copy, planGoals, planYear)
  if (goals) out.push('', goals)
  out.push('', copy.footer)
  return out.join('\n')
}

export interface YearShareCard {
  title: string
  /** En fazla 4 öne çıkan satır; sayı satırın içinde. */
  rows: string[]
  goalsLine: string | null
  footer: string
}

/** Görsel paylaşım kartının içeriği: metin paylaşımıyla aynı kaynak, kartta en çok 4 satır. */
export function yearShareCard(stats: YearStats, copy: YearShareCopy, planGoals = 0, planYear = stats.year + 1): YearShareCard {
  return {
    title: shareTitle(stats, copy),
    rows: yearHighlights(stats).slice(0, 4).map((h) => copy.lines[h.key].replace('{n}', String(h.value))),
    goalsLine: goalsShareLine(copy, planGoals, planYear),
    footer: copy.footer,
  }
}

export type YearStoryPage = 'intro' | 'tasks' | 'focus' | 'month' | 'workouts' | 'meals' | 'area' | 'ai' | 'plan' | 'share'

/** Hikâye sayfalarının eşikleri: bunun altındaki veri tek başına bir sayfa etmez. */
export const STORY_MIN_FOCUS_MINUTES = 60
export const STORY_MIN_BUSIEST_MONTH_TASKS = 3

/**
 * Yıl hikâyesinin sayfa sırası. Veri yoksa (özet yok) yalnız plan; yetersiz veri olan sayfa atlanır.
 * Kısa yılda (yeni hesap) ay grafiği anlamsız olduğundan 'month' çıkar. 'ai' yalnız Pro'da.
 */
export function yearStoryPages(stats: YearStats | null, opts: { pro: boolean; short: boolean }): YearStoryPage[] {
  if (!stats) return ['plan']
  const pages: YearStoryPage[] = ['intro']
  if (stats.tasksDone > 0) pages.push('tasks')
  if (stats.focusMinutes >= STORY_MIN_FOCUS_MINUTES) pages.push('focus')
  if (!opts.short && stats.busiestMonth != null && Math.max(0, ...stats.monthlyTasks) >= STORY_MIN_BUSIEST_MONTH_TASKS) pages.push('month')
  if (stats.workoutsDone > 0) pages.push('workouts')
  if (stats.mealsLogged > 0) pages.push('meals')
  if (stats.topArea != null) pages.push('area')
  if (opts.pro) pages.push('ai')
  pages.push('plan', 'share')
  return pages
}

/**
 * Hangi yıl özetlenir, hangi yıl planlanır. Aralık: bu yıl özetlenir, gelecek yıl planlanır.
 * Ocak: geçen yıl özetlenir, bu yıl planlanır. Diğer aylar sezon dışı.
 */
export function yearReviewSeason(today: string): { recapYear: number; planYear: number; inSeason: boolean } {
  const y = Number(today.slice(0, 4))
  const m = Number(today.slice(5, 7))
  if (m === 12) return { recapYear: y, planYear: y + 1, inSeason: true }
  return { recapYear: y - 1, planYear: y, inSeason: m === 1 }
}

/** Bugün ekranındaki yıl hikâyesi kartı sadece Aralık'ta görünür (kullanıcının yerel günü). */
export function isYearPromoDay(today: string): boolean {
  return today.slice(5, 7) === '12'
}

/**
 * Yılbaşı teması (kar, Noel Baba, çam ağacı) 1 Aralık ile 15 Ocak arası görünür.
 * `today` kullanıcının yerel günü (YYYY-AA-GG); sunucu UTC gününü vermez.
 */
export function isNewYearSeason(today: string): boolean {
  const md = today.slice(5, 10)
  return md >= '12-01' || md <= '01-15'
}

/** Ertesi yılın 1 Şubat'ından sonra özet donar: istemci üzerine yazmaz. */
export function canRefreshYearSnapshot(year: number, today: string): boolean {
  return today < `${year + 1}-02-01`
}

export function quarterStarts(year: number): string[] {
  return ['01', '04', '07', '10'].map((m) => `${year}-${m}-01`)
}

export function yearGoalInput(year: number, title: string, icon: string | null = null): CreateGoalInput {
  return { horizon: 'year', title: title.trim(), period_start: `${year}-01-01`, icon }
}

/** Dört çeyreğin hedefleri; boş başlık atlanır. */
export function quarterGoalInputs(year: number, parentId: string, titles: string[]): CreateGoalInput[] {
  const starts = quarterStarts(year)
  return titles.slice(0, 4).flatMap((title, i) => {
    const clean = title.trim()
    const start = starts[i]
    return clean && start ? [{ horizon: 'quarter' as const, title: clean, period_start: start, parent_id: parentId }] : []
  })
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/** Sunucudan gelen AI yorumunu doğrular. */
export function parseYearNarrative(value: unknown): YearNarrative | null {
  if (!isRecord(value)) return null
  const { headline, lines, next_year_hint: hint } = value
  if (typeof headline !== 'string' || !headline.trim() || !Array.isArray(lines)) return null
  const clean = lines.filter((l): l is string => typeof l === 'string' && l.trim().length > 0).slice(0, 5)
  if (clean.length === 0) return null
  return { headline: headline.trim(), lines: clean, next_year_hint: typeof hint === 'string' ? hint.trim() : '' }
}

/** AI çeyrek bölmesi: hedef başına dört başlık. Eksik çeyrek boş metin olur. */
export function parseQuarterSplit(value: unknown, goalCount: number): string[][] | null {
  if (!Array.isArray(value) || value.length !== goalCount) return null
  const out: string[][] = []
  for (const item of value) {
    if (!Array.isArray(item)) return null
    const quarters = item.slice(0, 4).map((q) => (typeof q === 'string' ? q.trim().slice(0, 200) : ''))
    while (quarters.length < 4) quarters.push('')
    if (quarters.every((q) => !q)) return null
    out.push(quarters)
  }
  return out
}
