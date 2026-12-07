import { clockToMinutes, formatDuration, shiftRemaining } from '@lifeos/shared/utils'
import type { Language } from '@/lib/i18n'

// Tanıtım sayfasındaki örnek gün: hero'daki Planlama ekranı ve gün bölümündeki program kartı
// aynı veriyi kullanır. Kaydırma uygulamanınki gibi shared'deki shiftRemaining ile yapılır.
// Saat sabittir (18:54, telefon ekran görüntüsüyle aynı an): gerçek saat sunucu ve tarayıcıda
// farklı içerik üretir, ziyaretçinin saat dilimine göre de değişirdi.

export const DEMO_NOW = 18 * 60 + 54

// Uygulamanın "Geciktim" seçenekleri (CapacityRow.tsx, DELAYS).
export const DEMO_DELAYS = [10, 15, 30, 60] as const

export type DemoBlockType = 'task' | 'meal' | 'workout' | 'routine'

export interface DemoBlock {
  id: string
  title: string
  type: DemoBlockType
  start_time: string
  end_time: string
  completed_at: string | null
}

export interface DemoTask {
  id: string
  title: string
}

export interface DemoStrings {
  plan_title: string
  date: string
  month: string
  week_days: readonly string[]
  week_dates: readonly number[]
  add: string
  now_badge: string
  remaining: (d: string) => string
  starts_in: (d: string) => string
  focus: string
  next: string
  next_task: string
  today: string
  agenda: string
  cap_summary: string
  shift_btn: string
  shift_done: (n: number) => string
  shift_nothing: string
}

export interface DemoDay {
  strings: DemoStrings
  blocks: readonly DemoBlock[]
  // Hero telefonundaki "Sıradaki görev": öncelik sahnesinin en üstündeki iş.
  nextTask: DemoTask
}

const DONE = '2026-12-06T00:00:00Z'

const block = (id: string, title: string, type: DemoBlockType, start: string, end: string, done = false): DemoBlock => ({
  id,
  title,
  type,
  start_time: start,
  end_time: end,
  completed_at: done ? DONE : null,
})

// Saatler iki dilde aynı; yalnız adlar çevrilir. Akşam blokları art arda: gecikme zincirleme kayar.
const SLOTS = [
  ['08:30', '09:15', 'meal', true],
  ['09:30', '11:00', 'task', true],
  ['12:30', '13:15', 'meal', true],
  ['15:00', '16:00', 'task', true],
  ['18:30', '19:30', 'task', false],
  ['19:30', '20:30', 'workout', false],
  ['20:30', '21:00', 'meal', false],
  ['22:00', '22:30', 'routine', false],
] as const

const blocksFrom = (titles: readonly string[]): DemoBlock[] =>
  SLOTS.map(([start, end, type, done], i) => block(`b${i}`, titles[i] ?? '', type, start, end, done))

const tr: DemoDay = {
  strings: {
    plan_title: 'Planlama',
    date: '6 Aralık Pazar',
    month: 'Aralık 2026',
    week_days: ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Pzr'],
    week_dates: [30, 1, 2, 3, 4, 5, 6],
    add: 'Ekle',
    now_badge: 'ŞU AN',
    remaining: (d) => `${d} kaldı`,
    starts_in: (d) => `${d} sonra başlıyor`,
    focus: 'Odaklan · 25 dk',
    next: 'Sıradaki',
    next_task: 'Sıradaki görev',
    today: 'Bugün',
    agenda: 'Program',
    cap_summary: '3 sa 55 dk görev · 1 sa boş',
    shift_btn: 'Geciktim',
    shift_done: (n) => `${n} blok kaydırıldı`,
    shift_nothing: 'Kaydırılacak blok yok',
  },
  blocks: blocksFrom([
    'Kalk, kahvaltı',
    'Haftalık rapor',
    'Öğle yemeği',
    'E-postaları bitir',
    'Sunum slaytları',
    'Antrenman: itiş günü',
    'Akşam yemeği',
    'Günü kapat',
  ]),
  nextTask: { id: 't0', title: 'Doktor randevusu al' },
}

const en: DemoDay = {
  strings: {
    plan_title: 'Planning',
    date: 'Sunday, December 6',
    month: 'December 2026',
    week_days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    week_dates: [30, 1, 2, 3, 4, 5, 6],
    add: 'Add',
    now_badge: 'NOW',
    remaining: (d) => `${d} left`,
    starts_in: (d) => `starts in ${d}`,
    focus: 'Focus · 25 min',
    next: 'Next',
    next_task: 'Next task',
    today: 'Today',
    agenda: 'Schedule',
    cap_summary: '3 h 55 min of tasks · 1 h free',
    shift_btn: "I'm late",
    shift_done: (n) => `${n} blocks shifted`,
    shift_nothing: 'Nothing left to shift',
  },
  blocks: blocksFrom([
    'Wake up, breakfast',
    'Weekly report',
    'Lunch',
    'Clear the inbox',
    'Presentation slides',
    'Workout: push day',
    'Dinner',
    'Close the day',
  ]),
  nextTask: { id: 't0', title: 'Book a doctor visit' },
}

export function getDemoDay(lang: Language): DemoDay {
  return lang === 'tr' ? tr : en
}

const startOf = (b: DemoBlock) => clockToMinutes(b.start_time)
const endOf = (b: DemoBlock) => clockToMinutes(b.end_time)

export interface NowState {
  current: DemoBlock | null
  next: DemoBlock | null
  // Şu anki bloğun sağ üst yazısı ve ilerleme çubuğu (0..1).
  label: string
  progress: number
  nextIn: string | null
}

// Uygulamadaki gibi: bitmemiş ve bitişi şimdiden sonra olan ilk blok "şu an" kartında durur.
export function nowState(blocks: readonly DemoBlock[], strings: DemoStrings, lang: Language): NowState {
  const pending = blocks.filter((b) => !b.completed_at && endOf(b) > DEMO_NOW).sort((a, b) => startOf(a) - startOf(b))
  const current = pending[0] ?? null
  const next = pending[1] ?? null
  const fmt = (m: number) => formatDuration(m, lang)
  if (!current) return { current, next, label: '', progress: 0, nextIn: null }
  const started = startOf(current) <= DEMO_NOW
  const label = started ? strings.remaining(fmt(endOf(current) - DEMO_NOW)) : strings.starts_in(fmt(startOf(current) - DEMO_NOW))
  const progress = started ? (DEMO_NOW - startOf(current)) / (endOf(current) - startOf(current)) : 0
  const nextIn = next ? strings.starts_in(fmt(startOf(next) - DEMO_NOW)) : null
  return { current, next, label, progress, nextIn }
}

export interface ShiftOutcome {
  blocks: DemoBlock[]
  moved: number
}

// "Geciktim": uygulamanın kendi kaydırma kuralı. Boşluklar gecikmeyi emer, art arda olanlar birlikte kayar.
export function shiftDemo(blocks: readonly DemoBlock[], delay: number): ShiftOutcome {
  const { updates } = shiftRemaining(blocks, delay, DEMO_NOW)
  const byId = new Map(updates.map((u) => [u.id, u]))
  const next = blocks.map((b) => {
    const u = byId.get(b.id)
    return u ? { ...b, start_time: u.start_time, end_time: u.end_time } : b
  })
  return { blocks: next, moved: updates.length }
}
