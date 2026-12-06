// Yılını planla: yıl özeti verisi, anlık görüntü (year_reviews, 086) ve AI çağrıları.
// Sayılar utils/yearReview.ts içinde hesaplanır; burası yalnızca veri toplar ve yazar.
import type { SupabaseClient } from '@supabase/supabase-js'
import type { LifeArea } from '../types/planning'
import type { YearNarrative, YearReview, YearStats } from '../types/yearReview'
import { calendarDateInTimeZone, todayDate } from '../utils/date'
import {
  canRefreshYearSnapshot,
  computeYearStats,
  parseQuarterSplit,
  parseYearNarrative,
  yearRange,
} from '../utils/yearReview'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Supabase = SupabaseClient<any>

const PAGE = 1000
// Güvenlik sınırı: yılda 20 bin satırdan fazlası özet için gerekmez.
const MAX_PAGES = 20

type PageResult<T> = PromiseLike<{ data: T[] | null; error: { message: string } | null }>

async function allPages<T>(query: (from: number, to: number) => PageResult<T>): Promise<T[]> {
  const out: T[] = []
  for (let page = 0; page < MAX_PAGES; page++) {
    const { data, error } = await query(page * PAGE, page * PAGE + PAGE - 1)
    if (error) throw error
    out.push(...(data ?? []))
    if (!data || data.length < PAGE) break
  }
  return out
}

function deviceTimeZone(): string {
  try { return Intl.DateTimeFormat().resolvedOptions().timeZone || 'Europe/Istanbul' } catch { return 'Europe/Istanbul' }
}

async function userTimeZone(supabase: Supabase, userId: string): Promise<string> {
  const { data } = await supabase.from('user_profiles').select('timezone').eq('id', userId).maybeSingle()
  const tz = (data as { timezone?: unknown } | null)?.timezone
  return typeof tz === 'string' && tz ? tz : deviceTimeZone()
}

/** Yılın sayılarını toplar ve hesaplar. Zaman damgalı tablolar saat dilimi payıyla okunur. */
export async function gatherYearStats(
  supabase: Supabase,
  userId: string,
  year: number,
  accountCreatedAt: string,
  today: string = todayDate(),
): Promise<YearStats> {
  const timeZone = await userTimeZone(supabase, userId)
  const created = new Date(accountCreatedAt)
  const accountStart = Number.isNaN(created.getTime()) ? `${year}-01-01` : calendarDateInTimeZone(created, timeZone)
  const { since, through } = yearRange(year, today, accountStart)
  // UTC damgası yerel günden en çok bir gün kayar; kesin süzme computeYearStats'ta.
  const tsFrom = `${year - 1}-12-31T00:00:00Z`
  const tsTo = `${year + 1}-01-02T00:00:00Z`

  const [doneTasks, focus, workouts, routines, meals, weights, goals] = await Promise.all([
    allPages<{ completed_at: string | null; area: LifeArea | null }>((from, to) => supabase
      .from('tasks').select('completed_at, area').eq('user_id', userId).eq('status', 'done')
      .gte('completed_at', tsFrom).lt('completed_at', tsTo).order('completed_at').range(from, to)),
    allPages<{ started_at: string; minutes: number }>((from, to) => supabase
      .from('focus_sessions').select('started_at, minutes').eq('user_id', userId)
      .gte('started_at', tsFrom).lt('started_at', tsTo).order('started_at').range(from, to)),
    allPages<{ date: string; duration_minutes: number | null }>((from, to) => supabase
      .from('workouts').select('date, duration_minutes').eq('user_id', userId).eq('status', 'completed')
      .gte('date', since).lte('date', through).order('date').range(from, to)),
    allPages<{ completed_on: string }>((from, to) => supabase
      .from('routine_completions').select('completed_on').eq('user_id', userId)
      .gte('completed_on', since).lte('completed_on', through).order('completed_on').range(from, to)),
    allPages<{ date: string }>((from, to) => supabase
      .from('meals').select('date').eq('user_id', userId)
      .gte('date', since).lte('date', through).order('date').range(from, to)),
    allPages<{ date: string; weight_kg: number }>((from, to) => supabase
      .from('weight_logs').select('date, weight_kg').eq('user_id', userId)
      .gte('date', since).lte('date', through).order('date').range(from, to)),
    supabase.from('goals').select('id', { count: 'exact', head: true }).eq('user_id', userId).eq('status', 'done')
      .gte('period_start', `${year}-01-01`).lte('period_start', `${year}-12-31`),
  ])
  if (goals.error) throw goals.error

  return computeYearStats({
    year, today, accountStart, timeZone,
    doneTasks, focus, workouts,
    routineDays: routines.map((r) => r.completed_on),
    mealDays: meals.map((m) => m.date),
    goalsDone: goals.count ?? 0,
    weights: weights.map((w) => ({ date: w.date, weight_kg: Number(w.weight_kg) })),
  })
}

export async function getYearReview(supabase: Supabase, userId: string, year: number): Promise<YearReview | null> {
  const { data, error } = await supabase
    .from('year_reviews').select('*').eq('user_id', userId).eq('year', year).maybeSingle()
  if (error) throw error
  return (data as YearReview | null) ?? null
}

/** Kaydı olan en son yıl; profil satırı sezon dışında geçen yılın özetini gösterir. */
export async function latestYearReviewYear(supabase: Supabase, userId: string): Promise<number | null> {
  const { data, error } = await supabase
    .from('year_reviews').select('year').eq('user_id', userId).order('year', { ascending: false }).limit(1)
  if (error) throw error
  const year = (data as Array<{ year: number }> | null)?.[0]?.year
  return typeof year === 'number' ? year : null
}

/** Sayıları yazar; narrative sütunu yükte olmadığı için korunur. */
export async function saveYearStats(supabase: Supabase, userId: string, stats: YearStats): Promise<void> {
  const { error } = await supabase
    .from('year_reviews')
    .upsert({ user_id: userId, year: stats.year, stats }, { onConflict: 'user_id,year' })
  if (error) throw error
}

export interface LoadedYearReview {
  stats: YearStats
  narrative: YearNarrative | null
  /** Anlık görüntü yazılamadı: AI yorumu istenemez (sunucu sayıları satırdan okur). */
  saved: boolean
}

/**
 * Özeti açar. Donmuş yılda saklanan sayılar döner; değilse yeniden hesaplanır ve yazılır.
 * Okuma ve yazma en iyi çaba: tablo yoksa ya da yazılamazsa sayılar yine gösterilir.
 */
export async function loadYearReview(
  supabase: Supabase,
  userId: string,
  year: number,
  accountCreatedAt: string,
  today: string = todayDate(),
): Promise<LoadedYearReview> {
  let stored: YearReview | null = null
  try { stored = await getYearReview(supabase, userId, year) } catch { stored = null }
  if (stored && !canRefreshYearSnapshot(year, today)) {
    return { stats: stored.stats, narrative: parseYearNarrative(stored.narrative), saved: true }
  }
  const stats = await gatherYearStats(supabase, userId, year, accountCreatedAt, today)
  let saved = true
  try { await saveYearStats(supabase, userId, stats) } catch { saved = false }
  return { stats, narrative: parseYearNarrative(stored?.narrative ?? null), saved }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/** Yılın AI yorumu (Pro). 402/429 olduğu gibi fırlar; çağıran describeAiError ile sınıflandırır. */
export async function requestYearNarrative(supabase: Supabase, year: number, language: 'tr' | 'en'): Promise<YearNarrative> {
  const { data, error } = await supabase.functions.invoke('ai-suggest', {
    body: { type: 'year_review', part: 'recap', year, language, today: todayDate() },
  })
  if (error) throw error
  const narrative = parseYearNarrative(isRecord(data) ? data['narrative'] : null)
  if (!narrative) throw new Error('ai-suggest: yıl yorumu gelmedi')
  return narrative
}

/** Yıl hedeflerini AI ile dört çeyreğe böler (Pro). Hiçbir şey yazmaz; kullanıcı düzenleyip kaydeder. */
export async function requestQuarterSplit(
  supabase: Supabase,
  year: number,
  goals: string[],
  language: 'tr' | 'en',
): Promise<string[][]> {
  const { data, error } = await supabase.functions.invoke('ai-suggest', {
    body: { type: 'year_review', part: 'split', year, goals, language, today: todayDate() },
  })
  if (error) throw error
  const quarters = parseQuarterSplit(isRecord(data) ? data['quarters'] : null, goals.length)
  if (!quarters) throw new Error('ai-suggest: çeyrek bölmesi gelmedi')
  return quarters
}
