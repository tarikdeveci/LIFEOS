import { test } from 'node:test'
import assert from 'node:assert/strict'

import { goalPeriodEnd, goalPeriodStart } from '../../packages/shared/src/utils/goals.ts'
import {
  canRefreshYearSnapshot,
  computeYearStats,
  formatYearShare,
  isNewYearSeason,
  isShortYear,
  parseQuarterSplit,
  parseYearNarrative,
  quarterGoalInputs,
  yearGoalInput,
  yearHighlights,
  yearReviewSeason,
  isYearPromoDay,
  yearShareCard,
  yearSpanWeeks,
  yearStoryPages,
  type YearShareCopy,
  type YearStatsInput,
} from '../../packages/shared/src/utils/yearReview.ts'

const base: YearStatsInput = {
  year: 2026,
  today: '2026-12-20',
  accountStart: '2026-01-01',
  timeZone: 'Europe/Istanbul',
  doneTasks: [],
  focus: [],
  workouts: [],
  routineDays: [],
  mealDays: [],
  goalsDone: 0,
  weights: [],
}

const copy: YearShareCopy = {
  titleYear: '{year} yılım',
  titleShort: 'İlk {weeks} haftam',
  titleShortOne: 'İlk haftam',
  lines: {
    tasks: '{n} görev', focusHours: '{n} saat odak', workouts: '{n} antrenman', activeDays: '{n} aktif gün',
    streak: '{n} gün seri', routines: '{n} rutin', meals: '{n} öğün', goals: '{n} hedef',
  },
  goalsLine: '{year} için {n} hedefim var.',
  footer: 'LifeOS',
}

test('yıl ufku: periyot yıl başı ve yıl sonu', () => {
  assert.equal(goalPeriodStart('year', '2027-08-14'), '2027-01-01')
  assert.equal(goalPeriodEnd('year', '2027-01-01'), '2027-12-31')
})

test('sezon: Aralık bu yılı özetler, Ocak geçen yılı, diğer aylar sezon dışı', () => {
  assert.deepEqual(yearReviewSeason('2026-12-06'), { recapYear: 2026, planYear: 2027, inSeason: true })
  assert.deepEqual(yearReviewSeason('2027-01-15'), { recapYear: 2026, planYear: 2027, inSeason: true })
  assert.equal(isYearPromoDay('2026-12-01'), true)
  assert.equal(isYearPromoDay('2026-12-31'), true)
  assert.equal(isYearPromoDay('2027-01-01'), false)
  assert.equal(isYearPromoDay('2026-11-30'), false)
  assert.deepEqual(yearReviewSeason('2027-05-01'), { recapYear: 2026, planYear: 2027, inSeason: false })
})

test('yılbaşı teması 1 Aralık ile 15 Ocak arası, iki uç dahil', () => {
  assert.equal(isNewYearSeason('2026-11-30'), false)
  assert.equal(isNewYearSeason('2026-12-01'), true)
  assert.equal(isNewYearSeason('2026-12-31'), true)
  assert.equal(isNewYearSeason('2027-01-01'), true)
  assert.equal(isNewYearSeason('2027-01-15'), true)
  assert.equal(isNewYearSeason('2027-01-16'), false)
  assert.equal(isNewYearSeason('2027-07-01'), false)
})

test('özet 1 Şubattan sonra donar', () => {
  assert.equal(canRefreshYearSnapshot(2026, '2027-01-31'), true)
  assert.equal(canRefreshYearSnapshot(2026, '2027-02-01'), false)
})

test('sayılar: görev, aktif gün, seri ve en yoğun ay', () => {
  const stats = computeYearStats({
    ...base,
    doneTasks: [
      { completed_at: '2026-03-01T09:00:00Z', area: 'work' },
      { completed_at: '2026-03-02T09:00:00Z', area: 'work' },
      { completed_at: '2026-03-03T09:00:00Z', area: 'health' },
      { completed_at: '2025-12-31T09:00:00Z', area: 'work' },
    ],
    goalsDone: 2,
  })
  assert.equal(stats.tasksDone, 3)
  assert.equal(stats.activeDays, 3)
  assert.equal(stats.longestStreak, 3)
  assert.equal(stats.busiestMonth, 3)
  assert.equal(stats.topArea, 'work')
  assert.equal(stats.goalsDone, 2)
})

test('yeni hesap kısa yıl sayılır ve hafta olarak gösterilir', () => {
  const stats = computeYearStats({ ...base, accountStart: '2026-11-20' })
  assert.equal(isShortYear(stats), true)
  assert.equal(yearSpanWeeks(stats), 5)
  assert.equal(isShortYear(computeYearStats(base)), false)
})

test('öne çıkanlar sıfırları atar, paylaşım metni kiloyu içermez', () => {
  const stats = computeYearStats({
    ...base,
    doneTasks: [{ completed_at: '2026-06-01T09:00:00Z', area: null }],
    weights: [{ date: '2026-01-05', weight_kg: 90 }, { date: '2026-12-01', weight_kg: 82 }],
  })
  assert.ok(yearHighlights(stats).every((h) => h.value > 0))
  const text = formatYearShare(stats, copy, 2)
  assert.match(text, /^2026 yılım/)
  assert.match(text, /• 1 görev/)
  assert.match(text, /2027 için 2 hedefim var\./)
  assert.doesNotMatch(text, /82|90|kg/)
})

test('paylaşım kartı en çok 4 satır alır, hedef satırı sadece hedef varken gelir', () => {
  const stats = computeYearStats({
    ...base,
    doneTasks: [{ completed_at: '2026-06-01T09:00:00Z', area: null }],
    routineDays: ['2026-06-01'],
    mealDays: ['2026-06-01'],
    goalsDone: 2,
    focus: [{ started_at: '2026-06-01T09:00:00Z', minutes: 120 }],
    workouts: [{ date: '2026-06-01', duration_minutes: 30 }],
  })
  const withGoals = yearShareCard(stats, copy, 2)
  assert.equal(withGoals.title, formatYearShare(stats, copy, 2).split('\n')[0])
  assert.equal(withGoals.rows.length, 4)
  assert.equal(withGoals.rows[0], '1 görev')
  assert.match(withGoals.goalsLine ?? '', /2027 için 2 hedefim var\./)
  assert.equal(yearShareCard(stats, copy, 0).goalsLine, null)
})

test('çeyrek hedefleri: boş başlık atlanır, üst hedefe bağlanır', () => {
  assert.deepEqual(yearGoalInput(2027, '  Koş  '), { horizon: 'year', title: 'Koş', period_start: '2027-01-01', icon: null })
  const qs = quarterGoalInputs(2027, 'p1', ['5 km', '', '10 km', 'Yarı maraton'])
  assert.deepEqual(qs.map((q) => q.period_start), ['2027-01-01', '2027-07-01', '2027-10-01'])
  assert.ok(qs.every((q) => q.horizon === 'quarter' && q.parent_id === 'p1'))
})

test('AI çıktısı ayrıştırılır, bozuk çıktı reddedilir', () => {
  assert.equal(parseYearNarrative(null), null)
  assert.equal(parseYearNarrative({ headline: 1 }), null)
  assert.equal(parseQuarterSplit({ goals: [] }, 1), null)
  assert.equal(parseQuarterSplit('x', 1), null)
})

test('hikâye sayfaları: özet yoksa yalnız plan, boş veride giriş, plan ve paylaşım', () => {
  const opts = { pro: false, short: false }
  assert.deepEqual(yearStoryPages(null, opts), ['plan'])
  const empty = computeYearStats(base)
  assert.deepEqual(yearStoryPages(empty, opts), ['intro', 'plan', 'share'])
})

test('hikâye sayfaları: kısa yıl ay sayfasını atlar, Pro yapay zekâ sayfası ekler', () => {
  const monthly = Array.from({ length: 12 }, (_, i) => (i === 2 ? 5 : 0))
  const stats = { ...computeYearStats(base), tasksDone: 5, busiestMonth: 3, monthlyTasks: monthly, topArea: 'health' as const }
  assert.deepEqual(yearStoryPages(stats, { pro: false, short: false }), ['intro', 'tasks', 'month', 'area', 'plan', 'share'])
  assert.deepEqual(yearStoryPages(stats, { pro: false, short: true }), ['intro', 'tasks', 'area', 'plan', 'share'])
  assert.deepEqual(yearStoryPages(stats, { pro: true, short: false }), ['intro', 'tasks', 'month', 'area', 'ai', 'plan', 'share'])
})

test('hikâye sayfaları: odak 60 dakikada, ay 3 görevde açılır; antrenman ve öğün varsa sayfa eklenir', () => {
  const at = (focusMinutes: number, peak: number) => ({
    ...computeYearStats(base),
    focusMinutes,
    busiestMonth: 6,
    monthlyTasks: Array.from({ length: 12 }, (_, i) => (i === 5 ? peak : 0)),
  })
  const opts = { pro: false, short: false }
  assert.ok(!yearStoryPages(at(59, 2), opts).includes('focus'))
  assert.ok(!yearStoryPages(at(59, 2), opts).includes('month'))
  assert.ok(yearStoryPages(at(60, 3), opts).includes('focus'))
  assert.ok(yearStoryPages(at(60, 3), opts).includes('month'))
  const active = { ...computeYearStats(base), workoutsDone: 2, mealsLogged: 4 }
  assert.deepEqual(yearStoryPages(active, opts), ['intro', 'workouts', 'meals', 'plan', 'share'])
})

test('kısa yıl başlığı: tek haftada tekil metin, fazlasında hafta sayısı', () => {
  const oneWeek = computeYearStats({ ...base, accountStart: '2026-12-17' })
  assert.equal(yearSpanWeeks(oneWeek), 1)
  assert.equal(yearShareCard(oneWeek, copy, 0).title, 'İlk haftam')
  const threeWeeks = computeYearStats({ ...base, accountStart: '2026-12-01' })
  assert.equal(yearShareCard(threeWeeks, copy, 0).title, 'İlk 3 haftam')
  const { titleShortOne: _drop, ...noOne } = copy
  assert.equal(yearShareCard(oneWeek, noOne, 0).title, 'İlk 1 haftam')
})
